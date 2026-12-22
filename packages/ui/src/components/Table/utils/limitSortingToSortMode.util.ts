import type { SortingState, TableSortMode } from '../Table.types';

type LimitSortingToSortModeArgs<TData> = {
  readonly sorting: SortingState<TData>;
  readonly sortMode?: TableSortMode;
};

export const limitSortingToSortMode = <TData>({
  sorting,
  sortMode = 'multiple',
}: LimitSortingToSortModeArgs<TData>) =>
  sortMode === 'single' ? sorting.slice(0, 1) : sorting;
