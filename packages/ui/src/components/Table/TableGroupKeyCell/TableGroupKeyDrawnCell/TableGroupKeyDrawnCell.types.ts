import type { TableGroupKeyDrawing } from '../TableGroupKeyCell.types';
import type { TableGroupKeyCellViewProps } from '../TableGroupKeyCellView/TableGroupKeyCellView.types';

export type TableGroupKeyDrawnCellProps = Omit<
  TableGroupKeyCellViewProps,
  'content'
> & {
  readonly drawing: TableGroupKeyDrawing;
};
