import type { SortingState } from '../Table.types';

type HasSameSortingArgs<TData> = {
  readonly left?: SortingState<TData>;
  readonly right?: SortingState<TData>;
};

export const hasSameSorting = <TData>({
  left = [],
  right = [],
}: HasSameSortingArgs<TData>) =>
  left.length === right.length &&
  left.every(
    ({ columnKey, direction }, index) =>
      right[index]?.columnKey === columnKey &&
      right[index].direction === direction,
  );
