import type { LoaderFunctionArgs, RouterContextProvider } from 'react-router';

import type { SortingState, TableColumn } from '#ui/components/Table';
import type {
  DataKey,
  FilterOptionsTransport,
  TableCellPalette,
  TableColumnGroupingCapability,
  TableGroupingState,
  TableLockedFilters,
  TableMetaState,
} from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { toChromeUiFlags } from '#ui/components/Table/utils/toChromeUiFlags.util';

import type {
  TableRouteLoaderSourceArgs,
  TableRouteSource,
} from './loaders.types';

import { appendPrimaryKeySorting } from '../shared/appendPrimaryKeySorting.util';
import { sanitizeSorting } from '../shared/sanitizeSorting.util';
import { appendDistinctFilterDescriptors } from './appendDistinctFilterDescriptors.util';
import { hasTableRouteSource } from './hasTableRouteSource.util';
import { readTableLoaderStateFromRequest } from './readTableLoaderStateFromRequest.util';
import { resolveTableCapabilityMeta } from './resolveTableCapabilityMeta.util';
import { startInjectedResolver } from './startInjectedResolver.util';

export type { TableRouteSource } from './loaders.types';

const NO_GROUPING_CAPABILITIES: Readonly<
  Record<string, TableColumnGroupingCapability>
> = {};

export type TableRouteLoaderData<
  TData extends Record<string, unknown>,
  TResponse,
> = Awaited<
  ReturnType<ReturnType<typeof createTableRouteLoader<TData, TResponse>>>
>;

type CreateTableRouteLoaderArgs<
  TData extends Record<string, unknown>,
  TResponse,
> = TableRouteLoaderSourceArgs<TData, TResponse> & {
  readonly appId: string;
  readonly cellPalette?: TableCellPalette;
  readonly columns: TableColumn<TData>[];
  readonly defaultColumnVisibility?: readonly DataKey<TData>[];
  readonly defaultFilters?: Readonly<
    Partial<Record<keyof TData & string, ColumnFilter>>
  >;
  readonly defaultGrouping?: TableGroupingState;
  readonly defaultSorting?: SortingState<TData>;
  readonly filterOptions?: { readonly transport: FilterOptionsTransport };
  readonly includeFilters?: boolean;
  readonly meta?: Partial<TableMetaState>;
  readonly persistenceKey: string;
  readonly resolveLockedFilters?: (args: {
    readonly context: Readonly<RouterContextProvider>;
    readonly request: Request;
  }) =>
    | Promise<TableLockedFilters | undefined>
    | TableLockedFilters
    | undefined;
  readonly title: TableMetaState['title'];
};

export const createTableRouteLoader = <
  TData extends Record<string, unknown>,
  TResponse,
>(
  args: CreateTableRouteLoaderArgs<TData, TResponse>,
) => {
  const {
    appId,
    cellPalette,
    columns,
    defaultColumnVisibility,
    defaultFilters,
    defaultGrouping,
    defaultSorting,
    filterOptions,
    includeFilters = true,
    persistenceKey,
    resolveLockedFilters,
    title,
  } = args;
  const source: TableRouteSource<TData, TResponse> = hasTableRouteSource(args)
    ? args.source
    : args;
  const { fetchPage, resolveGroupingCapabilities, schemaName, tableName } =
    source;
  const meta = { ...source.capabilities, ...args.meta };

  const decoratedColumns = filterOptions
    ? appendDistinctFilterDescriptors({
        columns,
        schemaName,
        tableName,
        transport: filterOptions.transport,
      })
    : columns;

  const capabilityMeta = resolveTableCapabilityMeta({ meta });
  const isUrlStateNested = meta.isUrlStateNested === true;
  const isColumnLayoutTransient = meta.isColumnLayoutTransient === true;
  const groupDetailsPath = meta.groupDetailsPath;
  const declaredLockedFilters = meta.lockedFilters;
  const startingSorting =
    defaultSorting &&
    sanitizeSorting<TData>(defaultSorting).filter(({ columnKey }) =>
      columns.some(({ key }) => key === columnKey),
    );

  return async ({ context, request }: LoaderFunctionArgs) => {
    const {
      columnOrder,
      columnPinning,
      columnSizing,
      columnVisibility,
      filters,
      grouping,
      groupingPreferences,
      metaUiFlags,
      settingsTabOrder,
      sorting,
      standaloneSortParam,
      totalsPlacement,
    } = readTableLoaderStateFromRequest<TData>({
      appId,
      columns,
      defaultColumnVisibility,
      defaultFilters,
      ...(defaultGrouping !== undefined && { defaultGrouping }),
      defaultSorting,
      includeFilters,
      includeGrouping: capabilityMeta.isGroupingEnabled,
      isColumnLayoutTransient,
      isUrlStateNested,
      persistenceKey,
      request,
    });
    const chromeUiFlags = toChromeUiFlags(metaUiFlags);

    const sanitizedSorting = sanitizeSorting<TData>(sorting);
    const effectiveSorting = appendPrimaryKeySorting<TData>({
      columns,
      sorting: sanitizedSorting,
    });
    const groupingState = {
      ...grouping,
      totalsPlacement,
    };

    const dataPromise = fetchPage({
      context,
      effectiveSorting,
      filters,
      grouping: groupingState,
      request,
      totalsPlacement,
    });
    void dataPromise.catch(() => undefined);

    const [groupingCapabilities, lockedFilters = declaredLockedFilters] =
      await Promise.all([
        startInjectedResolver(() =>
          resolveGroupingCapabilities && capabilityMeta.isGroupingEnabled
            ? resolveGroupingCapabilities()
            : NO_GROUPING_CAPABILITIES,
        ),
        startInjectedResolver(() =>
          resolveLockedFilters?.({ context, request }),
        ),
      ]);

    return {
      columnsState: {
        ...(cellPalette !== undefined && { cellPalette }),
        columnFilters: filters,
        columnOrder,
        columnPinning,
        columns: decoratedColumns,
        columnSizing,
        columnVisibility,
        sorting: sanitizedSorting,
      },
      dataPromise,
      groupingState,
      metaState: {
        ...chromeUiFlags,
        appId,
        persistenceKey,
        tableName,
        title,
        ...(schemaName !== undefined && { schemaName }),
        ...(source.pagePath !== undefined && { pagePath: source.pagePath }),
        ...meta,
        defaultGroupFold: groupingPreferences.defaultFold,
        groupDetailsPath,
        groupingCapabilities,
        hasDefaultFilters: defaultFilters !== undefined && includeFilters,
        hasDefaultGrouping:
          defaultGrouping !== undefined && capabilityMeta.isGroupingEnabled,
        hasDefaultSorting: defaultSorting !== undefined,
        isColumnLayoutTransient,
        isDefaultSortingActive:
          defaultSorting !== undefined && standaloneSortParam === null,
        isUrlStateNested,
        lockedFilters,
        preferredGroupingMode: groupingPreferences.mode,
        settingsTabOrder,
        startingSorting,
        ...capabilityMeta,
      },
    };
  };
};
