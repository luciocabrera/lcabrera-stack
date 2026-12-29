import type { ColumnFiltersState } from '#ui/components/Table/Table.types';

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

  return {
    filterKeys: Object.keys(columnFilters).filter(
      (key) => !activeSearchKeys.includes(key),
    ),
    searchKeys: activeSearchKeys,
    searchText: activeSearchKeys
      .map((key) => readSearchText(columnFilters[key]))
      .join(', '),
  };
};
