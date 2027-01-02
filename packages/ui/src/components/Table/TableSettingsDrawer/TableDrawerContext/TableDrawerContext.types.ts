import type {
  TableColumnsState,
  TableDensityPatch,
  TableGroupingState,
  TableQuickAction,
  TableTotalsPlacement,
  TableViewMode,
} from '#ui/components/Table/Table.types';
import type { QuickFilterChoice } from '#ui/components/Table/TableQuickFilters/TableQuickFilters.types';
import type { TStore } from '#ui/hooks/useStore.hook';

export type TableDrawerChoicesState = {
  readonly areSortSignsShown: boolean;
  readonly quickActions: readonly TableQuickAction[];
  /** Those that never leave the bar are not in it. */
  readonly quickFilters: readonly QuickFilterChoice[];
  readonly view: TableViewMode;
};

export type TableDrawerColumnsState<TData> = Pick<
  TableColumnsState<TData>,
  | 'columnFilters'
  | 'columnOrder'
  | 'columnPinning'
  | 'columnSizing'
  | 'columnVisibility'
  | 'sorting'
>;

export type TableDrawerContextValue<TData = Record<string, unknown>> = {
  readonly choicesStore: TStore<TableDrawerChoicesState>;
  readonly columnsStore: TStore<TableDrawerColumnsState<TData>>;
  readonly densityStore: TStore<TableDrawerDensityState>;
  readonly groupingStore: TStore<TableGroupingState>;
  readonly totalsPlacementStore: TStore<TableDrawerTotalsPlacementState>;
};

export type TableDrawerDensityState = TableDensityPatch;

export type TableDrawerProviderProps = {
  readonly children: React.ReactNode;
};

export type TableDrawerTotalsPlacementState = {
  readonly totalsPlacement: TableTotalsPlacement;
};
