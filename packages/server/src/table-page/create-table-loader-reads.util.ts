import type {
  ColumnFilter,
  ColumnFilterMapper,
  IgnoreAccents,
} from '../filters/filters.types.ts';
import type {
  TableGroupingCapabilities,
  TablePageGrouping,
  TablePageRead,
  TablePageSortRule,
} from './table-page.types.ts';

import { toQueryFilters } from '../filters/to-query-filters.util.ts';
import { toQuerySortRules } from './to-query-sort-rules.util.ts';

export type CreateTableLoaderReadsArgs<
  TPage,
  TGrouping extends TablePageGrouping,
> = {
  /** Changes the filter of a column before it becomes a clause. A column left out keeps its filter. */
  readonly filterMappers?: Readonly<
    Partial<Record<string, ColumnFilterMapper>>
  >;
  /** Text filters that compare without accents: on every column, or on the ones named. Defaults to none. */
  readonly ignoreAccents?: IgnoreAccents;
  /** Size of the first page the table opens on. */
  readonly limit: number;
  readonly reader: {
    readonly selectGroupingCapabilities: () => Promise<TableGroupingCapabilities>;
    readonly selectPage: (read: TableLoaderRead<TGrouping>) => Promise<TPage>;
  };
  /** The IANA zone a date filter on each column counts days in. A column left out uses the session's. */
  readonly timeZones?: Readonly<Partial<Record<string, string>>>;
};

export type TableLoaderPageArgs<
  TGrouping extends TablePageGrouping = TablePageGrouping,
> = {
  readonly effectiveSorting: readonly TablePageSortRule[];
  readonly filters: Readonly<Record<string, ColumnFilter>>;
  /** A grouping with no keys reads rows. */
  readonly grouping?: TGrouping;
  readonly totalsPlacement?: NonNullable<TablePageRead['totalsPlacement']>;
};

export type TableLoaderRead<
  TGrouping extends TablePageGrouping = TablePageGrouping,
> = Omit<TablePageRead, 'grouping'> & {
  readonly grouping?: TGrouping;
};

export const createTableLoaderReads = <
  TPage,
  TGrouping extends TablePageGrouping = TablePageGrouping,
>({
  filterMappers,
  ignoreAccents,
  limit,
  reader,
  timeZones,
}: CreateTableLoaderReadsArgs<TPage, TGrouping>) => ({
  fetchPage: async ({
    effectiveSorting,
    filters,
    grouping,
    totalsPlacement,
  }: TableLoaderPageArgs<TGrouping>) =>
    reader.selectPage({
      filters: toQueryFilters({
        filterMappers,
        filters,
        ignoreAccents,
        timeZones,
      }),
      ...(grouping !== undefined && { grouping }),
      includeTotal: true,
      limit,
      offset: 0,
      sort: toQuerySortRules({ sorting: effectiveSorting }).map(
        ({ columnKey, direction }) => ({ column: columnKey, direction }),
      ),
      ...(totalsPlacement !== undefined && { totalsPlacement }),
    }),
  resolveGroupingCapabilities: async () => reader.selectGroupingCapabilities(),
});
