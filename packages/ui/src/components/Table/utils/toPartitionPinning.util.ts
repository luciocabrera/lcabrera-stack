import type {
  ColumnPinningState,
  PinnedColumnPartitionState,
} from '../Table.types';

/** The columns a table shows as pinned, by key. Unlike the pinning an app or reader sets, they include the group columns of a grouped table. */
export const toPartitionPinning = <TData>({
  leftPinnedCols,
  rightPinnedCols,
}: PinnedColumnPartitionState<TData>): ColumnPinningState<TData> => ({
  left: leftPinnedCols.map(({ key }) => key),
  right: rightPinnedCols.map(({ key }) => key),
});
