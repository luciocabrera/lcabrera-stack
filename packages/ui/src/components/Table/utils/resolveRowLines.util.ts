import type { ReactNode } from 'react';

import type { TableColumn } from '../Table.types';

import { isEmptyCellContent } from '../TableBodyCell/utils/isEmptyCellContent.util';
import { isLineColumn } from './isLineColumn.util';
import { isTablePlaceholderRow } from './isTablePlaceholderRow.util';

export type TableCellPlace =
  | {
      readonly content: ReactNode;
      readonly index: number;
      readonly isLast: boolean;
      readonly kind: 'line';
    }
  | {
      readonly kind: 'spanning';
      readonly rowSpan: number;
    };

type PlacedColumn<TData> = {
  readonly col: TableColumn<TData>;
  readonly place: TableCellPlace;
};

type ResolveRowLinesArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly hasFooter: boolean;
  readonly isStructural: boolean;
  readonly row: TData;
};

const isShownInCard = <TData>({ col, place }: PlacedColumn<TData>) =>
  place.kind === 'line' &&
  col.compact !== 'hidden' &&
  !isEmptyCellContent(place.content);

export const resolveRowLines = <TData extends Record<string, unknown>>({
  columns,
  hasFooter,
  isStructural,
  row,
}: ResolveRowLinesArgs<TData>) => {
  const isWhole = isStructural || isTablePlaceholderRow(row);
  const contents = new Map(
    columns
      .filter((col) => !isWhole && isLineColumn(col))
      .map((col) => [col.key, col.renderLines?.(row) ?? []]),
  );
  const count = Math.max(1, ...contents.values().map(({ length }) => length));
  const rowSpan = hasFooter ? count + 1 : count;

  return Array.from({ length: count }, (_, index) => {
    const cells = columns.flatMap((col): readonly PlacedColumn<TData>[] => {
      const lines = contents.get(col.key);

      if (lines !== undefined)
        return [
          {
            col,
            place: {
              content: lines[index] ?? '',
              index,
              isLast: !hasFooter && index === count - 1,
              kind: 'line',
            },
          },
        ];

      return index === 0 ? [{ col, place: { kind: 'spanning', rowSpan } }] : [];
    });

    return {
      cells,
      hasCardRule: cells.some((cell) => isShownInCard(cell)),
      key: `line-${index}`,
    };
  });
};
