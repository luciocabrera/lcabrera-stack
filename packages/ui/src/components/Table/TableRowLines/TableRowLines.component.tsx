/**
 * One row of the data drawn as several lines: a `<tbody>` with a `<tr>` per line.
 * In a narrow container the `<tbody>` is the card and its `<tr>` elements have `display: contents`, so the cells of every line are placed in one box by their `order`.
 */

import * as stylex from '@stylexjs/stylex';

import { useHasTableCards } from '#ui/components/Table/hooks';
import { tableCardBoxStyles } from '#ui/components/Table/TableBase/tableCardBox.stylex';
import { TableRow } from '#ui/components/Table/TableRow';
import { resolveLineCardOrder } from '#ui/components/Table/utils/resolveLineCardOrder.util';
import { resolveRowLines } from '#ui/components/Table/utils/resolveRowLines.util';

import type { TableRowLinesProps } from './TableRowLines.types';

import { styles } from './TableRowLines.stylex';

export const TableRowLines = <TData extends Record<string, unknown>>({
  columns,
  customStylex,
  isStriped,
  isStructural,
  renderCell,
  row,
  ...rest
}: TableRowLinesProps<TData>) => {
  const hasCards = useHasTableCards();
  const lines = resolveRowLines({ columns, isStructural, row });

  return (
    <tbody
      data-testid='table-body'
      role={hasCards ? 'rowgroup' : undefined}
      {...stylex.props(
        styles.row,
        isStriped && styles.striped,
        hasCards && tableCardBoxStyles.box,
        hasCards && styles.cards,
        hasCards && isStriped && styles.cardsStriped,
      )}
    >
      {lines.map(({ cells, hasCardRule, key }, index) => (
        <TableRow
          {...rest}
          customStylex={[
            styles.line,
            hasCards && styles.cardLine,
            hasCards &&
              hasCardRule &&
              styles.cardRule(resolveLineCardOrder(index)),
            customStylex,
          ]}
          key={key}
        >
          {cells.map((cell) => renderCell(cell))}
        </TableRow>
      ))}
    </tbody>
  );
};
