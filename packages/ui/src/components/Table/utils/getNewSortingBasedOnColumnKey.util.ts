import type { SortDirection } from '#ui/types/ui.types';

import type { DataKey, SortingState, TableSortMode } from '../Table.types';

type GetNewSortingBasedOnColumnKeyArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly existingSorting?: SortingState<TData>;
  readonly sorting?: SortDirection;
  readonly sortMode?: TableSortMode;
};

export const getNewSortingBasedOnColumnKey = <TData>({
  columnKey,
  existingSorting = [],
  sorting,
  sortMode = 'multiple',
}: GetNewSortingBasedOnColumnKeyArgs<TData>) => {
  if (!sorting) {
    return existingSorting.filter((s) => s.columnKey !== columnKey);
  }

  if (sortMode === 'single') {
    return [{ columnKey, direction: sorting }];
  }

  const hasExistingSort = existingSorting.some(
    (s) => s.columnKey === columnKey,
  );

  if (hasExistingSort) {
    return existingSorting.map((s) =>
      s.columnKey === columnKey ? { columnKey, direction: sorting } : s,
    );
  }

  return [...existingSorting, { columnKey, direction: sorting }];
};
