import type { TableColumn } from '../Table.types';

import { isLineColumn } from './isLineColumn.util';

type LinesFooterCell = {
  readonly colSpan: number;
  readonly hasContent: boolean;
  readonly key: string;
};

export const resolveLinesFooterCells = <TData>(
  columns: readonly TableColumn<TData>[],
) =>
  columns.reduce<LinesFooterCell[]>((cells, column, index) => {
    if (!isLineColumn(column)) return cells;

    const previous = columns[index - 1];
    const last = cells.at(-1);

    if (last && previous && isLineColumn(previous))
      cells[cells.length - 1] = { ...last, colSpan: last.colSpan + 1 };
    else
      cells.push({
        colSpan: 1,
        hasContent: last === undefined,
        key: String(column.key),
      });

    return cells;
  }, []);
