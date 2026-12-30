/**
 * The cells of a row, with each one that only the card shows right after the field before it, so that a screen reader and the Tab key meet it near where it stands.
 */

import type { TableColumn } from '../Table.types';
import type { TableCardColumn } from './toCardColumns.util';

type WithCardOnlyColumnsArgs<TData> = {
  readonly cardColumns: readonly TableCardColumn<TData>[];
  readonly columns: readonly TableColumn<TData>[];
};

export const withCardOnlyColumns = <TData>({
  cardColumns,
  columns,
}: WithCardOnlyColumnsArgs<TData>) =>
  cardColumns.reduce<readonly TableCardColumn<TData>[]>(
    (cells, column, index) => {
      if (!column.isCardOnly) return cells;

      const previousKey = cardColumns[index - 1]?.key;
      const place = cells.findIndex(({ key }) => key === previousKey) + 1;

      return cells.toSpliced(place, 0, column);
    },
    columns,
  );
