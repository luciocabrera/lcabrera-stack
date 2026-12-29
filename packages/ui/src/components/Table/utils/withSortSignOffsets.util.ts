import type { TableColumnsState } from '../Table.types';

import { getPinnedColumnOffsets } from './getPinnedColumnOffsets.util';
import { withSortSignRoom } from './withSortSignRoom.util';

type WithSortSignOffsetsArgs<TData> = {
  readonly columnsState: Pick<
    TableColumnsState<TData>,
    'columnSizing' | 'pinnedColumnOffsets' | 'pinnedColumnPartition' | 'sorting'
  >;
  readonly hasColumnMenu: boolean;
};

export const withSortSignOffsets = <TData>({
  columnsState,
  hasColumnMenu,
}: WithSortSignOffsetsArgs<TData>) => {
  const { columnSizing, pinnedColumnOffsets, pinnedColumnPartition, sorting } =
    columnsState;

  if (Object.keys(pinnedColumnOffsets).length === 0) return pinnedColumnOffsets;

  const { leftPinnedCols, rightPinnedCols } = pinnedColumnPartition;
  const sortedKeys = new Set(sorting.map(({ columnKey }) => columnKey));

  return getPinnedColumnOffsets<TData>({
    columnPinning: {
      left: leftPinnedCols.map(({ key }) => key),
      right: rightPinnedCols.map(({ key }) => key),
    },
    columnSizing,
    effectiveColumns: [...leftPinnedCols, ...rightPinnedCols].map((column) =>
      withSortSignRoom({
        column,
        hasColumnMenu,
        isSorted: sortedKeys.has(column.key),
      }),
    ),
  });
};
