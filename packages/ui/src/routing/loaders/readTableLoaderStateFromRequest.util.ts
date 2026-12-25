import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ColumnVisibilityState,
  SortingState,
  TableColumn,
} from '#ui/components/Table';
import type {
  DataKey,
  TableGroupingState,
} from '#ui/components/Table/Table.types';
import type { PersistedState } from '#ui/components/Table/utils/persistence.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import {
  TABLE_NESTED_URL_STATE_PREFIX,
  TABLE_TOTALS_PLACEMENT_PARAM,
} from '#ui/components/Table/Table.constants';
import {
  readPersistedStateFromCookie,
  readPersistedUiFlagsFromCookie,
} from '#ui/components/Table/utils';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { getGlobalSettingsFromCookie } from '#ui/utils/globalSettings';

import { sanitizeFiltersByColumns } from '../shared/sanitizeFiltersByColumns.util';
import { sanitizeLayoutByColumns } from '../shared/sanitizeLayoutByColumns.util';
import { resolveLoaderFilters } from './resolveLoaderFilters.util';
import { resolveLoaderGrouping } from './resolveLoaderGrouping.util';
import { resolveLoaderSorting } from './resolveLoaderSorting.util';
import { resolveLoaderTotalsPlacement } from './resolveLoaderTotalsPlacement.util';

type ReadTableLoaderStateFromRequestArgs<
  TData extends Record<string, unknown>,
> = {
  readonly appId?: string;
  readonly columns?: readonly TableColumn<TData>[];
  readonly defaultColumnVisibility?: readonly DataKey<TData>[];
  readonly defaultFilters?: Readonly<
    Partial<Record<keyof TData & string, ColumnFilter>>
  >;
  readonly defaultGrouping?: TableGroupingState;
  readonly defaultSorting?: SortingState<TData>;
  readonly includeFilters?: boolean;
  readonly includeGrouping?: boolean;
  readonly isColumnLayoutTransient?: boolean;
  readonly isUrlStateNested?: boolean;
  readonly persistenceKey: string;
  readonly request: Request;
};

export const readTableLoaderStateFromRequest = <
  TData extends Record<string, unknown>,
>({
  appId,
  columns,
  defaultColumnVisibility,
  defaultFilters,
  defaultGrouping,
  defaultSorting,
  includeFilters = false,
  includeGrouping = false,
  isColumnLayoutTransient = false,
  isUrlStateNested = false,
  persistenceKey,
  request,
}: ReadTableLoaderStateFromRequestArgs<TData>) => {
  const url = new URL(request.url);
  const param = (key: string) =>
    url.searchParams.get(
      `${isUrlStateNested ? TABLE_NESTED_URL_STATE_PREFIX : ''}${key}`,
    );

  const cookieHeader = request.headers.get('Cookie');
  const cookieState: Partial<PersistedState> = isColumnLayoutTransient
    ? {}
    : readPersistedStateFromCookie({
        appId,
        cookieString: cookieHeader ?? undefined,
        persistenceKey,
      });

  const metaUiFlags = readPersistedUiFlagsFromCookie({
    appId,
    cookieString: cookieHeader ?? undefined,
    persistenceKey,
  });

  const { grouping: groupingPreferences, tablePanel: tablePanelPreferences } =
    getGlobalSettingsFromCookie({
      appId,
      cookieString: cookieHeader ?? undefined,
      fallback: INITIAL_GLOBAL_SETTINGS,
    });

  const settingsTabOrder = tablePanelPreferences.settingsTabOrder;

  const standaloneSortParam = param('sorting');

  const persistedLayout = {
    columnOrder: (cookieState.columnOrder ?? []) as ColumnOrderState<TData>,
    columnPinning:
      cookieState.columnPinning ??
      ({ left: [], right: [] } as ColumnPinningState<TData>),
    columnSizing: (cookieState.columnSizing ?? {}) as ColumnSizingState<TData>,
    columnVisibility: (cookieState.columnVisibility ??
      new Set(defaultColumnVisibility)) as ColumnVisibilityState<TData>,
    sorting: resolveLoaderSorting<TData>({
      defaultSorting,
      param: standaloneSortParam,
    }),
  };

  const {
    columnOrder,
    columnPinning,
    columnSizing,
    columnVisibility,
    sorting,
  } = columns
    ? sanitizeLayoutByColumns({ columns, ...persistedLayout })
    : persistedLayout;

  const standaloneFiltersParam = includeFilters ? param('filters') : undefined;

  const parsedFilters = resolveLoaderFilters<TData>({
    defaultFilters,
    param: standaloneFiltersParam,
  });

  const filters = columns
    ? sanitizeFiltersByColumns({
        columns,
        filters: parsedFilters,
      })
    : parsedFilters;

  const standaloneGroupingParam = includeGrouping
    ? param('grouping')
    : undefined;

  const grouping = resolveLoaderGrouping({
    columns,
    ...(includeGrouping &&
      defaultGrouping !== undefined && { defaultGrouping }),
    param: standaloneGroupingParam,
  });

  const totalsPlacement = resolveLoaderTotalsPlacement({
    param: param(TABLE_TOTALS_PLACEMENT_PARAM),
    persisted: metaUiFlags.totalsPlacement,
    preference: groupingPreferences.totalsPlacement,
  });

  return {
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
    standaloneFiltersParam,
    standaloneGroupingParam,
    standaloneSortParam,
    totalsPlacement,
  };
};
