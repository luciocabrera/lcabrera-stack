import type {
  ColumnSizingState,
  DataKey,
  TableColumnsState,
} from '#ui/components/Table/Table.types';
import type { TStore } from '#ui/hooks/useStore.hook';

import { toPartitionPinning } from '#ui/components/Table/utils/toPartitionPinning.util';

import { resolveColumnSizingUpdate } from './resolveColumnSizingUpdate.util';

type WriteColumnSizingArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly columnsStore: TStore<TableColumnsState<TData>>;
  readonly heldWidths?: ColumnSizingState<TData>;
  readonly width: number | undefined;
};

export const writeColumnSizing = <TData>({
  columnKey,
  columnsStore,
  heldWidths,
  width,
}: WriteColumnSizingArgs<TData>) => {
  const { columnSizing, effectiveColumns, pinnedColumnPartition } =
    columnsStore.get();

  columnsStore.set(
    resolveColumnSizingUpdate<TData>({
      columnKey,
      columnPinning: toPartitionPinning(pinnedColumnPartition),
      columnSizingState: { ...columnSizing, ...heldWidths },
      effectiveColumns,
      width,
    }),
  );
};
