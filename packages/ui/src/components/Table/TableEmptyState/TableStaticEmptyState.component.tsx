import * as stylex from '@stylexjs/stylex';

import { useHasTableCards } from '#ui/components/Table/hooks';
import { TableSpanningCell } from '#ui/components/Table/TableSpanningCell/TableSpanningCell.component';

import { styles } from './TableEmptyState.stylex';
import { TableEmptyStateBody } from './TableEmptyStateBody.component';

export const TableStaticEmptyState = () => {
  const hasCards = useHasTableCards();

  return (
    <tr
      role={hasCards ? 'row' : undefined}
      {...stylex.props(styles.row, hasCards && styles.rowCards)}
    >
      <TableSpanningCell customStylex={styles.cell}>
        <div
          data-empty-state=''
          data-testid='table-empty-state-viewport'
          {...stylex.props(styles.staticViewport)}
        >
          <TableEmptyStateBody />
        </div>
      </TableSpanningCell>
    </tr>
  );
};
