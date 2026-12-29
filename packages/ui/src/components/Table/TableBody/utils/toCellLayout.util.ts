import type { TableBodyCellLayout } from '#ui/components/Table/TableBodyCell/TableBodyCell.types';

export const toCellLayout = ({
  align,
  card,
  hasSignRoom,
  isFill,
  isNumeric,
  place,
  staticWidths,
  topRowHeight,
}: TableBodyCellLayout) => ({
  align,
  card,
  hasSignRoom,
  isFill,
  isNumeric,
  place,
  staticWidths,
  topRowHeight,
});
