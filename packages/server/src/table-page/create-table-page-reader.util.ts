import type { QueryResultRow } from 'pg';

import type { ExecutorOptions } from '../db/db.types.ts';
import type { GroupKeyPeriod } from '../db/group-query-builder/group-query-builder.types.ts';
import type { SortOrder } from '../db/query-builder/query-builder.types.ts';
import type {
  ColumnFilterMapper,
  IgnoreAccents,
} from '../filters/filters.types.ts';
import type { ColumnSort } from '../sort/sort.types.ts';
import type {
  TableEmptyValues,
  TablePage,
  TablePageRead,
  TablePageTarget,
} from './table-page.types.ts';

import { DAY_TEXT_TYPES } from '../db/db.constants.ts';
import { deleteRows } from '../db/delete-rows.util.ts';
import { getColumnGroupingCapabilities } from '../db/get-column-grouping-capabilities.util.ts';
import { getRowsCount } from '../db/get-rows-count.util.ts';
import { resolveGroupRead } from '../db/olap/resolve-group-read.util.ts';
import { resolveGroupRestriction } from '../db/olap/resolve-group-restriction.util.ts';
import { toGroupKeyTruncations } from '../db/olap/to-group-key-truncations.util.ts';
import { selectRows } from '../db/select-rows.util.ts';
import { assertEmptyValues } from './assert-empty-values.util.ts';
import { assertFilterMappers } from './assert-filter-mappers.util.ts';
import { assertIgnoreAccents } from './assert-ignore-accents.util.ts';
import { assertSortOrders } from './assert-sort-orders.util.ts';
import { assertTimeZones } from './assert-time-zones.util.ts';
import { createTableLoaderReads } from './create-table-loader-reads.util.ts';
import { createTablePageLoader } from './create-table-page-loader.util.ts';
import { parseTablePageParams } from './parse-table-page-params.util.ts';
import { selectGroupedTablePage } from './select-grouped-table-page.util.ts';
import {
  TABLE_PAGE_DEFAULT_GROUP_MAX_ROWS,
  TABLE_PAGE_DEFAULT_LIMIT,
  TABLE_PAGE_DEFAULT_MAX_LIMIT,
  TABLE_SOURCE_CAPABILITIES,
} from './table-page.constants.ts';
import { toKeysetCursor } from './to-keyset-cursor.util.ts';
import { toOrderedSort } from './to-ordered-sort.util.ts';

export type CreateTablePageReaderArgs<
  TKey extends string = string,
  TColumn extends string = string,
> = {
  /** Page size of the first page and of a request that names no `limit`. Defaults to 50. */
  readonly defaultLimit?: number;
  /** Where rows with no value in the sorted column stand, in either direction. Left out, they are last ascending and first descending. `last` keeps a descending sort off a plain index: see the README. Every key of `columns` must be in `target.allowedColumns` and not the primary key. */
  readonly emptyValues?: TableEmptyValues<TColumn>;
  /** Order a request that sends no usable sort gets. Defaults to `primaryKey` ascending. */
  readonly fallbackSort?: readonly ColumnSort[];
  /** Columns a row read projects. Defaults to `target.allowedColumns`. */
  readonly fields?: readonly string[];
  /** Changes the filter a reader set on a column before any read uses it, for a column that stores its values in one form. No answer drops the filter. Every key must be in `target.allowedColumns`. */
  readonly filterMappers?: TableFilterMappers<TColumn>;
  /** Row ceiling of a grouped read, which is never paginated. Defaults to 5000. */
  readonly groupMaxRows?: number;
  /** Makes text filters find a value with or without its accents: on every column, or on the ones named. Off by default, because a plain trigram index does not serve it: see the README. Every name must be in `target.allowedColumns`. */
  readonly ignoreAccents?: IgnoreAccents<TColumn>;
  /** Sort keys that name no data column; dropped from every read this reader resolves. */
  readonly ignoredSortColumns?: readonly string[];
  /** Largest page a request can ask for; smaller pages pass through. Defaults to 1000. */
  readonly maxLimit?: number;
  /** Longest ORDER BY a request can ask for. Defaults to the allowed column count. */
  readonly maxSortRules?: number;
  /** Path the route answering with `pageLoader` is mounted at; `source` carries it to the grid. */
  readonly pagePath?: string;
  /** Unique, non-null column that breaks sort ties and anchors keyset pages. */
  readonly primaryKey: TKey;
  /** How to sort a column whose stored value is not the order a reader expects: a list of its codes, or a collation. Every key must be in `target.allowedColumns`, and not the primary key. */
  readonly sortOrders?: TableSortOrders<TColumn>;
  readonly target: TablePageTarget;
  /** The IANA zone a date filter on each column counts days in, and a period group on a `timestamptz` column truncates in. A column left out uses the session's for a filter and UTC for a group. Every key must be in `target.allowedColumns`. */
  readonly timeZones?: Readonly<Partial<Record<TColumn, string>>>;
};

export type TableFilterMappers<TColumn extends string = string> = Readonly<
  Partial<Record<TColumn, ColumnFilterMapper>>
>;

export type TablePageGroupReadArgs = Omit<
  Parameters<typeof resolveGroupRead>[0],
  'maxLimit' | 'primaryKey' | 'selectTruncations'
>;

export type TablePageGroupRestrictionArgs = Omit<
  Parameters<typeof resolveGroupRestriction>[0],
  'selectTruncations'
>;

export type TableSortOrders<TColumn extends string = string> = Readonly<
  Partial<Record<TColumn, SortOrder>>
>;

const bindTablePageReads = <
  TRow extends QueryResultRow,
  TKey extends keyof TRow & string,
>({
  defaultLimit = TABLE_PAGE_DEFAULT_LIMIT,
  emptyValues,
  fallbackSort,
  fields,
  filterMappers,
  groupMaxRows = TABLE_PAGE_DEFAULT_GROUP_MAX_ROWS,
  ignoreAccents,
  ignoredSortColumns,
  maxLimit = TABLE_PAGE_DEFAULT_MAX_LIMIT,
  maxSortRules,
  pagePath,
  primaryKey,
  sortOrders,
  target,
  timeZones,
  tx,
}: CreateTablePageReaderArgs<TKey, keyof TRow & string> & ExecutorOptions) => {
  const sortRuleCeiling = maxSortRules ?? target.allowedColumns.length;
  const projection = fields ?? target.allowedColumns;

  const selectGroupingCapabilities = async () =>
    getColumnGroupingCapabilities({
      columns: target.allowedColumns,
      schema: target.schema,
      table: target.table,
      tx,
    });

  const selectGroupKeyTruncations = async (
    periods: Readonly<Record<string, GroupKeyPeriod>> | undefined,
  ) => {
    const columns = Object.keys(periods ?? {});

    if (columns.length === 0) return {};

    return toGroupKeyTruncations({
      capabilities: await getColumnGroupingCapabilities({
        columns,
        schema: target.schema,
        table: target.table,
        tx,
      }),
      periods,
      timeZones,
    });
  };

  const selectPage = async ({
    cursor,
    filters,
    grouping,
    includeTotal,
    limit,
    offset,
    sort,
    totalsPlacement = 'last',
  }: TablePageRead): Promise<TablePage<TRow>> => {
    const boundedSort = sort.slice(0, sortRuleCeiling);

    if (grouping !== undefined && grouping.keys.length > 0) {
      return selectGroupedTablePage({
        filters,
        grouping,
        maxRows: groupMaxRows,
        sort: boundedSort,
        subtotalPlacement: totalsPlacement,
        target,
        timeZones,
        tx,
      });
    }

    const boundedLimit = Math.min(maxLimit, Math.max(1, limit));
    const keysetCursor = toKeysetCursor({
      cursor,
      sort: boundedSort,
      uniqueColumn: primaryKey,
    });

    const readRows = async () =>
      selectRows<TRow>({
        ...target,
        fields: projection,
        filters,
        limit: boundedLimit,
        sort: toOrderedSort({
          emptyValues,
          primaryKey,
          sort: boundedSort,
          sortOrders,
        }),
        tx,
        types: DAY_TEXT_TYPES,
        ...(keysetCursor === undefined ? { offset } : { cursor: keysetCursor }),
      });
    const readTotal = async () =>
      includeTotal
        ? getRowsCount({ ...target, column: primaryKey, filters, tx })
        : undefined;
    const [data, total] =
      tx === undefined
        ? await Promise.all([readRows(), readTotal()])
        : [await readRows(), await readTotal()];

    return {
      data,
      hasMore:
        total === undefined
          ? data.length === boundedLimit
          : offset + data.length < total,
      ...(total !== undefined && { total }),
    };
  };

  const resolveTableGroupRead = async (args: TablePageGroupReadArgs) =>
    resolveGroupRead({
      ...args,
      maxLimit,
      primaryKey,
      selectTruncations: selectGroupKeyTruncations,
      sort: args.sort.filter(
        ({ column }) => !(ignoredSortColumns ?? []).includes(column),
      ),
    });

  const resolveTableGroupRestriction = async (
    args: TablePageGroupRestrictionArgs,
  ) =>
    resolveGroupRestriction({
      ...args,
      selectTruncations: selectGroupKeyTruncations,
    });

  const resolvePageRead = async (params: URLSearchParams) => {
    const parsed = parseTablePageParams({
      defaultLimit,
      fallbackSort: fallbackSort ?? [
        { columnKey: primaryKey, direction: 'asc' },
      ],
      filterMappers,
      ignoreAccents,
      ignoredSortColumns,
      params,
      timeZones,
    });

    return parsed.kind === 'refused'
      ? parsed
      : resolveTableGroupRead({ ...parsed.params, params });
  };

  const deleteRow = async (id: TRow[TKey]) => {
    await deleteRows({
      ...target,
      filters: [{ column: primaryKey, operator: 'eq', value: id }],
      tx,
    });
  };

  return {
    deleteRow,
    pageLoader: createTablePageLoader({ resolvePageRead, selectPage }),
    resolveGroupRead: resolveTableGroupRead,
    resolveGroupRestriction: resolveTableGroupRestriction,
    resolvePageRead,
    selectGroupingCapabilities,
    selectGroupKeyTruncations,
    selectPage,
    source: {
      ...createTableLoaderReads({
        filterMappers,
        ignoreAccents,
        limit: defaultLimit,
        reader: { selectGroupingCapabilities, selectPage },
        timeZones,
      }),
      capabilities: TABLE_SOURCE_CAPABILITIES,
      ...(pagePath !== undefined && { pagePath }),
      schemaName: target.schema,
      tableName: target.table,
    },
  };
};

const bindTablePageReader = <
  TRow extends QueryResultRow,
  TKey extends keyof TRow & string,
>(
  args: CreateTablePageReaderArgs<TKey, keyof TRow & string>,
) => {
  assertSortOrders({
    columns: args.target.allowedColumns,
    primaryKey: args.primaryKey,
    sortOrders: args.sortOrders ?? {},
  });

  return {
    ...bindTablePageReads<TRow, TKey>(args),
    inTransaction: ({ tx }: Required<ExecutorOptions>) =>
      bindTablePageReads<TRow, TKey>({ ...args, tx }),
  };
};

export const createTablePageReader = <
  TRow extends QueryResultRow,
  TKey extends keyof TRow & string,
>(
  args: CreateTablePageReaderArgs<TKey, keyof TRow & string>,
) => {
  assertEmptyValues({
    columns: args.target.allowedColumns,
    emptyColumns: Object.keys(args.emptyValues?.columns ?? {}),
    primaryKey: args.primaryKey,
  });
  assertFilterMappers({
    columns: args.target.allowedColumns,
    filterMappers: args.filterMappers ?? {},
  });
  assertIgnoreAccents({
    columns: args.target.allowedColumns,
    ignoreAccents: args.ignoreAccents ?? false,
  });
  assertTimeZones({
    columns: args.target.allowedColumns,
    timeZones: args.timeZones ?? {},
  });

  return {
    ...bindTablePageReader<TRow, TKey>(args),
    withSortOrders: (sortOrders: TableSortOrders<keyof TRow & string>) =>
      bindTablePageReader<TRow, TKey>({
        ...args,
        sortOrders: { ...args.sortOrders, ...sortOrders },
      }),
  };
};

export type TablePageReader<
  TRow extends QueryResultRow = QueryResultRow,
  TKey extends keyof TRow & string = keyof TRow & string,
> = ReturnType<typeof createTablePageReader<TRow, TKey>>;
