import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ColumnVisibilityState,
  DataKey,
  SortingState,
  TableColumn,
  TableColumnAggregate,
  TableSortMode,
} from '#ui/components/Table/Table.types';
import type { ColumnAxisEmittedAggregate } from '#ui/components/Table/utils/columnAxisEmitted.types';
import type { Sorting } from '#ui/types/ui.types';

import { deriveColumnViewState } from '#ui/components/Table/utils';
import { getNewSortingBasedOnColumnKey } from '#ui/components/Table/utils/getNewSortingBasedOnColumnKey.util';
import { hasSameSorting } from '#ui/components/Table/utils/hasSameSorting.util';
import { serializeSortingToURL } from '#ui/utils/urlState';

export type SortingChange<TData> =
  | Sorting<TData>
  | { readonly columnKey?: undefined; readonly direction?: undefined };

type ResolveColumnSortingUpdateArgs<TData> = {
  readonly aggregates: readonly TableColumnAggregate[];
  readonly columnAxis?: string;
  readonly columnAxisEmitted?: readonly ColumnAxisEmittedAggregate[];
  readonly columnOrder: ColumnOrderState<TData>;
  readonly columnPinning: ColumnPinningState<TData>;
  readonly columns: readonly TableColumn<TData>[];
  readonly columnSizing?: ColumnSizingState<TData>;
  readonly columnVisibility?: ColumnVisibilityState<TData>;
  readonly existingSorting?: SortingState<TData>;
  readonly groupingKeys: readonly string[];
  readonly hasDefaultSorting?: boolean;
  readonly isDefaultSortingActive?: boolean;
  readonly replacesColumnKey?: DataKey<TData>;
  readonly shouldKeepDefaultSorting?: boolean;
  readonly sort: SortingChange<TData>;
  readonly sortMode?: TableSortMode;
};

type ResolveColumnSortingUpdateResult<TData> =
  | {
      readonly kind: 'ignored';
    }
  | {
      readonly kind: 'unchanged';
    }
  | {
      readonly kind: 'updated';
      readonly persistenceEntry: {
        readonly searchParamKey: 'sorting';
        readonly searchParamValue?: string;
      };
      readonly sorting: SortingState<TData>;
      readonly viewState: ReturnType<typeof deriveColumnViewState<TData>>;
    };

export const resolveColumnSortingUpdate = <TData>({
  aggregates,
  columnAxis,
  columnAxisEmitted,
  columnOrder,
  columnPinning,
  columns,
  columnSizing,
  columnVisibility,
  existingSorting = [],
  groupingKeys,
  hasDefaultSorting = false,
  isDefaultSortingActive,
  replacesColumnKey,
  shouldKeepDefaultSorting,
  sort,
  sortMode,
}: ResolveColumnSortingUpdateArgs<TData>): ResolveColumnSortingUpdateResult<TData> => {
  const { columnKey, direction } = sort;

  if (columnKey === 'actions') {
    return { kind: 'ignored' };
  }

  const sorting =
    columnKey === undefined
      ? []
      : getNewSortingBasedOnColumnKey<TData>({
          columnKey,
          existingSorting,
          isDefaultSortingActive,
          replacesColumnKey,
          shouldKeepDefaultSorting,
          sorting: direction,
          sortMode,
        });

  if (hasSameSorting({ left: existingSorting, right: sorting })) {
    return { kind: 'unchanged' };
  }

  return {
    kind: 'updated',
    persistenceEntry: {
      searchParamKey: 'sorting',
      searchParamValue: serializeSortingToURL({
        keepWhenEmpty: hasDefaultSorting,
        sorting,
      }),
    },
    sorting,
    viewState: deriveColumnViewState<TData>({
      aggregates,
      columnOrder,
      columnPinning,
      columns,
      columnSizing,
      columnVisibility,
      groupingKeys,
      sorting,
      ...(columnAxis !== undefined && { columnAxis }),
      ...(columnAxisEmitted !== undefined && { columnAxisEmitted }),
    }),
  };
};
