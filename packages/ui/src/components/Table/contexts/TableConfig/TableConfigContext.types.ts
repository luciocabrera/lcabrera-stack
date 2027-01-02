import type {
  ColumnSizingState,
  SortingState,
  TableColumnsState,
  TableGroupExpansionState,
  TableGroupingState,
  TableLayoutMode,
  TableMetaState,
  TableSortMode,
} from '#ui/components/Table/Table.types';
import type { ColumnAxisEmittedAggregate } from '#ui/components/Table/utils/columnAxisEmitted.types';
import type { TStore } from '#ui/hooks/useStore.hook';
import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

export type TableConfigContextValue<TData = Record<string, unknown>> = {
  readonly columnsStore: TStore<TableColumnsState<TData>>;
  readonly expansionStore: TStore<TableGroupExpansionState>;
  readonly groupingStore: TStore<TableGroupingState>;
  readonly metaStore: TStore<TableMetaState>;
};

export type TableConfigProviderProps<TData extends Record<string, unknown>> = {
  readonly children: React.ReactNode;
  readonly columnAxisEmitted?: readonly ColumnAxisEmittedAggregate[];
  readonly columnsState?: Partial<TableColumnsState<TData>>;
  readonly groupingState?: Partial<TableGroupingState>;
  /** Seeds the columns store's first widths when `columnsState` carries none; never resynced. */
  readonly initialColumnSizing?: ColumnSizingState<TData>;
  /** The starting order when `columnsState` carries no sort: read once, and it gives way to the reader's first pick. */
  readonly initialSorting?: Readonly<SortingState<TData>>;
  readonly layout?: TableLayoutMode;
  readonly metaState?: Partial<TableMetaState>;
  readonly sortMode?: TableSortMode;
};

export type TablePersistence = {
  readonly columnSizing: PersistCookie;
  /** Always reloads the rows, and starts a history step. */
  readonly tableSearch: PersistCookie;
  /** Always reloads the rows, and replaces the step `tableSearch` started once the page is on it. */
  readonly tableSearchChange: PersistCookie;
  readonly tableState: PersistCookie;
  readonly uiFlags: PersistCookie;
};

type PersistCookie = (entries: readonly PersistCookieEntry[]) => void;
