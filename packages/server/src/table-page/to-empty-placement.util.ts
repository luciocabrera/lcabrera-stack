import type { TableEmptyValues } from './table-page.types.ts';

type ToEmptyPlacementArgs = {
  readonly column: string;
  readonly emptyValues?: TableEmptyValues;
};

export const toEmptyPlacement = ({
  column,
  emptyValues: { columns = {}, others } = {},
}: ToEmptyPlacementArgs) => {
  const own = Object.hasOwn(columns, column) ? columns[column] : undefined;

  return own ?? others;
};
