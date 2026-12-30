import type { SortDirection } from '#ui/types/ui.types';

import type { DataKey, SortingState, TableSortMode } from '../Table.types';

type GetNewSortingBasedOnColumnKeyArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly existingSorting?: SortingState<TData>;
  readonly isDefaultSortingActive?: boolean;
  readonly replacesColumnKey?: DataKey<TData>;
  readonly shouldKeepDefaultSorting?: boolean;
  readonly sorting?: SortDirection;
  readonly sortMode?: TableSortMode;
};

export const getNewSortingBasedOnColumnKey = <TData>({
  columnKey,
  existingSorting = [],
  isDefaultSortingActive = false,
  replacesColumnKey,
  shouldKeepDefaultSorting = false,
  sorting,
  sortMode = 'multiple',
}: GetNewSortingBasedOnColumnKeyArgs<TData>) => {
  if (!sorting) {
    return existingSorting.filter((s) => s.columnKey !== columnKey);
  }

  const picked = { columnKey, direction: sorting };

  if (sortMode === 'single') {
    return [picked];
  }

  const current = existingSorting.find((s) => s.columnKey === columnKey);
  const replaced =
    existingSorting.find((s) => s.columnKey === replacesColumnKey) ?? current;

  if (replaced) {
    return existingSorting.map((s) => {
      if (s === replaced) return picked;

      return s === current ? replaced : s;
    });
  }

  return isDefaultSortingActive && !shouldKeepDefaultSorting
    ? [picked]
    : [...existingSorting, picked];
};
