import type { DataKey } from '#ui/components/Table/Table.types';

export type ResizeHandlePlace = 'between' | 'corner' | 'end';

export type ResizeHandleProps<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly columnLabel: string;
  readonly minWidth?: number;
  /** Where it stands on the end of its column: across the line to the next one, inside the table at its last column, or before the settings button in the corner. */
  readonly place?: ResizeHandlePlace;
};
