import * as stylex from '@stylexjs/stylex';

import { useGetTableRowHeight } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useHasTableCards } from '#ui/components/Table/hooks';
import { tableBodyCellStyles } from '#ui/components/Table/TableBodyCell/TableBodyCell.stylex';
import { tableBodyCellCardStyles } from '#ui/components/Table/TableBodyCell/TableBodyCellCard.stylex';
import { isTextCellContent } from '#ui/components/Table/TableBodyCell/utils/isTextCellContent.util';
import { resolveCellTopStyles } from '#ui/components/Table/TableBodyCell/utils/resolveCellTopStyles.util';
import { TableRow } from '#ui/components/Table/TableRow';
import { resolveLineCardOrder } from '#ui/components/Table/utils/resolveLineCardOrder.util';
import { resolveLinesFooterCells } from '#ui/components/Table/utils/resolveLinesFooterCells.util';

import type { TableLinesFooterProps } from './TableLinesFooter.types';

const WIDTHS = { maxWidth: undefined, minWidth: 0, width: undefined };

export const TableLinesFooter = <TData extends Record<string, unknown>>({
  columns,
  content,
  customStylex,
  lineCount,
}: TableLinesFooterProps<TData>) => {
  const hasCards = useHasTableCards();
  const topRowHeight = useGetTableRowHeight();

  return (
    <TableRow customStylex={customStylex}>
      {resolveLinesFooterCells(columns).map(({ colSpan, hasContent, key }) => (
        <td
          colSpan={colSpan}
          data-testid='table-lines-footer'
          key={key}
          role={hasCards ? 'cell' : undefined}
          {...stylex.props(
            tableBodyCellStyles.base(),
            tableBodyCellStyles.staticLayout(WIDTHS),
            ...resolveCellTopStyles({
              isTextContent: isTextCellContent(content),
              topRowHeight,
            }),
            hasCards && tableBodyCellCardStyles.cell(WIDTHS),
            hasCards && tableBodyCellCardStyles.full,
            hasCards &&
              tableBodyCellCardStyles.order(resolveLineCardOrder(lineCount)),
            hasCards && !hasContent && tableBodyCellCardStyles.hidden,
          )}
        >
          {Boolean(hasContent) && content}
        </td>
      ))}
    </TableRow>
  );
};
