import type {
  ColumnFiltersState,
  DataKey,
} from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { getNewColumnFiltersBasedOnColumnKey } from '#ui/components/Table/utils/getNewColumnFiltersBasedOnColumnKey.util';
import {
  serializeExplicitFiltersToURL,
  serializeFiltersToURL,
} from '#ui/utils/urlState';

type ResolveColumnFilterUpdateArgs<TData> = {
  readonly columnFiltersState?: ColumnFiltersState<TData>;
  readonly columnKey: DataKey<TData>;
  readonly filter?: ColumnFilter | null;
  readonly hasDefaultFilters?: boolean;
};

export const resolveColumnFilterUpdate = <TData>({
  columnFiltersState,
  columnKey,
  filter,
  hasDefaultFilters = false,
}: ResolveColumnFilterUpdateArgs<TData>) => {
  const columnFilters = getNewColumnFiltersBasedOnColumnKey<TData>({
    columnFilter: filter ?? undefined,
    columnFiltersState,
    columnKey,
  });

  return {
    columnFilters,
    persistenceEntry: {
      searchParamKey: 'filters' as const,
      searchParamValue: hasDefaultFilters
        ? serializeExplicitFiltersToURL(columnFilters)
        : serializeFiltersToURL(columnFilters),
    },
  };
};
