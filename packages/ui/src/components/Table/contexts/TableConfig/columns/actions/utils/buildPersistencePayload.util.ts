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
  serializeFiltersToURL,
  serializeSortingToURL,
} from '#ui/utils/urlState';

type BuildPersistencePayloadArgs<TData> = {
  readonly columnFilters: ColumnFiltersState<TData>;
  readonly columnOrder: ColumnOrderState<TData>;
  readonly columnPinning: ColumnPinningState<TData>;
  readonly columnSizing: ColumnSizingState<TData>;
  readonly columnVisibility?: ColumnVisibilityState<TData>;
  readonly hasDefaultSorting?: boolean;
  readonly persistenceKey: string;
  readonly sorting: SortingState<TData>;
};

export const buildPersistencePayload = <TData>({
  columnFilters,
  columnOrder,
  columnPinning,
  columnSizing,
  columnVisibility,
  hasDefaultSorting = false,
  persistenceKey,
  sorting,
}: BuildPersistencePayloadArgs<TData>) => {
  const entries: TablePersistenceEntry[] = [
    {
      searchParamKey: 'filters',
      searchParamValue: serializeFiltersToURL(columnFilters),
    },
    {
      searchParamKey: 'sorting',
      searchParamValue: serializeSortingToURL<TData>({
        keepWhenEmpty: hasDefaultSorting,
        sorting,
      }),
    },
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
