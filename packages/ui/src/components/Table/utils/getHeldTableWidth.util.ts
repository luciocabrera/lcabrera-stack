import type { ColumnSizingState, TableColumn } from '../Table.types';

import { hasHeldColumns } from './hasHeldColumns.util';
import { sumColumnWidths } from './sumColumnWidths.util';

type GetHeldTableWidthArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly columnSizing: ColumnSizingState<TData>;
};

/** The width all columns take together, once each has a stored one. */
export const getHeldTableWidth = <TData>(args: GetHeldTableWidthArgs<TData>) =>
  hasHeldColumns(args) ? sumColumnWidths(args) : undefined;
