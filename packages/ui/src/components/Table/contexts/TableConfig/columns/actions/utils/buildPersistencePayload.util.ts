import type {
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ColumnVisibilityState,
  SortingState,
  TablePersistenceEntry,
} from '#ui/components/Table/Table.types';

import {
  serializeExplicitFiltersToURL,
  serializeFiltersToURL,
  serializeSortingToURL,
} from '#ui/utils/urlState';

type BuildPersistencePayloadArgs<TData> = {
  readonly columnFilters: ColumnFiltersState<TData>;
  readonly columnOrder: ColumnOrderState<TData>;
  readonly columnPinning: ColumnPinningState<TData>;
  readonly columnSizing: ColumnSizingState<TData>;
  readonly columnVisibility?: ColumnVisibilityState<TData>;
  readonly hasDefaultFilters?: boolean;
  readonly hasDefaultSorting?: boolean;
  readonly isDefaultSortingKept?: boolean;
  readonly isStartingSortingRestored?: boolean;
  readonly persistenceKey: string;
  readonly sorting: SortingState<TData>;
};

export const buildPersistencePayload = <TData>({
  columnFilters,
  columnOrder,
  columnPinning,
  columnSizing,
  columnVisibility,
  hasDefaultFilters = false,
  hasDefaultSorting = false,
  isDefaultSortingKept = false,
  isStartingSortingRestored = false,
  persistenceKey,
  sorting,
}: BuildPersistencePayloadArgs<TData>) => {
  const entries: TablePersistenceEntry[] = [
    {
      searchParamKey: 'filters',
      searchParamValue: hasDefaultFilters
        ? serializeExplicitFiltersToURL(columnFilters)
        : serializeFiltersToURL(columnFilters),
    },
    ...(isDefaultSortingKept
      ? []
      : [
          {
            searchParamKey: 'sorting',
            searchParamValue: isStartingSortingRestored
              ? undefined
              : serializeSortingToURL<TData>({
                  keepWhenEmpty: hasDefaultSorting,
                  sorting,
                }),
          },
        ]),
    {
      persistenceKey,
      slice: 'columnSizing',
      valueSlice: columnSizing,
    },
    {
      persistenceKey,
      slice: 'columnPinning',
      valueSlice: columnPinning,
    },
    {
      persistenceKey,
      slice: 'columnOrder',
      valueSlice: columnOrder,
    },
  ];

  if (columnVisibility) {
    entries.push({
      persistenceKey,
      slice: 'columnVisibility',
      valueSlice: columnVisibility,
    });
  }

  return entries;
};
