import type {
  ColumnSizingState,
  TableColumnsState,
} from '#ui/components/Table/Table.types';
import type { TStore } from '#ui/hooks/useStore.hook';

import { getPinnedColumnOffsets } from '#ui/components/Table/utils';
import { toPartitionPinning } from '#ui/components/Table/utils/toPartitionPinning.util';

type ReplaceColumnSizingArgs<TData> = {
  readonly columnSizing: ColumnSizingState<TData>;
  readonly columnsStore: TStore<TableColumnsState<TData>>;
};

export const replaceColumnSizing = <TData>({
  columnSizing,
  columnsStore,
}: ReplaceColumnSizingArgs<TData>) => {
  const { effectiveColumns, pinnedColumnPartition } = columnsStore.get();

  columnsStore.set({
    columnSizing,
    pinnedColumnOffsets: getPinnedColumnOffsets<TData>({
      columnPinning: toPartitionPinning(pinnedColumnPartition),
      columnSizing,
      effectiveColumns,
    }),
  });
};
