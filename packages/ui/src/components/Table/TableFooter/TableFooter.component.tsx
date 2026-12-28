import * as stylex from '@stylexjs/stylex';

import { useGetTableTotalRows } from '#ui/components/Table/contexts/TableData/data/selectors';
import { useHasTableCards } from '#ui/components/Table/hooks/useHasTableCards.hook';
import { useHasTableRowLines } from '#ui/components/Table/hooks/useHasTableRowLines.hook';
import { useTableGroupTree } from '#ui/components/Table/hooks/useTableGroupTree.hook';
import { TableSpanningCell } from '#ui/components/Table/TableSpanningCell/TableSpanningCell.component';
import { resolveFooterAriaRowIndex } from '#ui/components/Table/utils/resolveFooterAriaRowIndex.util';

import type { TableFooterProps } from './TableFooter.types';

import { styles } from './TableFooter.stylex';

export const TableFooter = ({ children }: TableFooterProps) => {
  const hasCards = useHasTableCards();
  const hasRowLines = useHasTableRowLines();
  const totalRows = useGetTableTotalRows();
  const { isTreeGrid, rows } = useTableGroupTree();

  return (
    <tfoot
      data-testid='table-footer'
      role={hasCards ? 'rowgroup' : undefined}
      {...stylex.props(styles.footer, hasCards && styles.footerCards)}
    >
      <tr
        aria-rowindex={
          hasRowLines
            ? undefined
            : resolveFooterAriaRowIndex({
                totalRows: isTreeGrid ? rows.length : totalRows,
              })
        }
        role={hasCards ? 'row' : undefined}
        {...stylex.props(styles.row, hasCards && styles.rowCards)}
      >
        <TableSpanningCell customStylex={styles.cell}>
          {children}
        </TableSpanningCell>
      </tr>
    </tfoot>
  );
};
