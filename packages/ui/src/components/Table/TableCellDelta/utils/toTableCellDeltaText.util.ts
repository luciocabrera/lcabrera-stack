import type { TableCellDeltaDirection } from '../TableCellDelta.types';

type ToTableCellDeltaTextArgs = {
  readonly direction: TableCellDeltaDirection;
  readonly magnitude: string;
};

const TABLE_CELL_DELTA_GLYPHS: Readonly<
  Record<TableCellDeltaDirection, string>
> = {
  decrease: '▼ ',
  increase: '▲ ',
  unchanged: '±',
};

export const toTableCellDeltaText = ({
  direction,
  magnitude,
}: ToTableCellDeltaTextArgs) =>
  `${TABLE_CELL_DELTA_GLYPHS[direction]}${magnitude}`;
