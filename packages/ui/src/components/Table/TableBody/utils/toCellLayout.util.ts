import type { TableBodyCellLayout } from '#ui/components/Table/TableBodyCell/TableBodyCell.types';

export const toCellLayout = ({
  align,
  card,
  isFill,
  isNumeric,
  staticWidths,
}: TableBodyCellLayout) => ({ align, card, isFill, isNumeric, staticWidths });
