import type { ColumnFiltersState } from '#ui/components/Table/Table.types';

import { hasReversedDates } from '#ui/components/Table/filters/utils/hasReversedDates.util';
import { readSearchText } from '#ui/components/Table/TableQuickFilters/TableQuickSearch/readSearchText.util';

type SplitActiveFiltersArgs = {
  readonly columnFilters: ColumnFiltersState;
  readonly searchKeys: readonly string[];
};

export const splitActiveFilters = ({
  columnFilters,
  searchKeys,
}: SplitActiveFiltersArgs) => {
  const activeSearchKeys = searchKeys.filter(
    (key) => readSearchText(columnFilters[key]) !== '',
  );

  const activeSearchKeySet = new Set(activeSearchKeys);
  const filterKeys = Object.keys(columnFilters).filter(
    (key) => !activeSearchKeySet.has(key),
  );

  return {
    filterKeys,
    hasFilters: filterKeys[0] !== undefined,
    hasReversedRange: filterKeys.some((key) =>
      hasReversedDates(columnFilters[key]),
    ),
    hasSearch: activeSearchKeys[0] !== undefined,
    searchKeys: activeSearchKeys,
    searchText: activeSearchKeys
      .map((key) => readSearchText(columnFilters[key]))
      .join(', '),
  };
};
