/**
 * One row of the data drawn as several lines: a `<tbody>` with a `<tr>` per line.
 * In a narrow container the `<tbody>` is the card and its `<tr>` elements have `display: contents`, so the cells of every line are placed in one box by their `order`.
 */

import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { TableLinesFooterContext } from '#ui/components/Table/contexts/TableConfig/TableLinesFooterContext.context';
import { useHasTableCards } from '#ui/components/Table/hooks';
import { tableCardBoxStyles } from '#ui/components/Table/TableBase/tableCardBox.stylex';
import { isEmptyCellContent } from '#ui/components/Table/TableBodyCell/utils/isEmptyCellContent.util';
import { TableRow } from '#ui/components/Table/TableRow';
import { isTablePlaceholderRow } from '#ui/components/Table/utils/isTablePlaceholderRow.util';
import { resolveLineCardOrder } from '#ui/components/Table/utils/resolveLineCardOrder.util';
import { resolveRowLines } from '#ui/components/Table/utils/resolveRowLines.util';

import type { TableRowLinesProps } from './TableRowLines.types';

import { TableLinesFooter } from './TableLinesFooter/TableLinesFooter.component';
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
  const renderLinesFooter = use(TableLinesFooterContext);
  const footer =
    isStructural || isTablePlaceholderRow(row)
      ? undefined
      : renderLinesFooter?.(row);
  const hasFooter = typeof footer !== 'boolean' && !isEmptyCellContent(footer);
  const lines = resolveRowLines({ columns, hasFooter, isStructural, row });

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
      {Boolean(hasFooter) && (
        <TableLinesFooter
          columns={columns}
          content={footer}
          customStylex={[styles.line, hasCards && styles.cardLine]}
          lineCount={lines.length}
        />
      )}
    </tbody>
  );
};
