import type {
  ColumnSizingState,
  DataKey,
} from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';

import { writeColumnSizing } from './utils';

export type ColumnSizingArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  /** The drawn width of every column, so the ones beside a resized column stay as they are. */
  readonly heldWidths?: ColumnSizingState<TData>;
  readonly width: number | undefined;
};

export const useSetColumnSizingWithoutSync = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();

  return ({ columnKey, heldWidths, width }: ColumnSizingArgs<TData>) => {
    writeColumnSizing<TData>({ columnKey, columnsStore, heldWidths, width });
  };
};
