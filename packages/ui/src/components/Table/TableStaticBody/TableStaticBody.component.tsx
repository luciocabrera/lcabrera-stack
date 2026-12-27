import * as stylex from '@stylexjs/stylex';

import {
  useHasTableCards,
  useTableGroupTree,
} from '#ui/components/Table/hooks';
import { TableBodyRows } from '#ui/components/Table/TableBodyRows';
import { TableStaticEmptyState } from '#ui/components/Table/TableEmptyState/TableStaticEmptyState.component';

import { useGetTableIsLoading } from '../contexts/TableData/data/selectors';
import { styles } from './TableStaticBody.stylex';

export const TableStaticBody = () => {
  const hasCards = useHasTableCards();
  const isLoadingState = useGetTableIsLoading();
  const { rows } = useTableGroupTree();

  return (
    <tbody
      data-testid='table-body'
      role={hasCards ? 'rowgroup' : undefined}
      {...stylex.props(styles.body, hasCards && styles.cards)}
    >
      {!isLoadingState && rows.length === 0 ? (
        <TableStaticEmptyState />
      ) : (
        <TableBodyRows
          endIndex={rows.length}
          isLoadingState={isLoadingState}
          startIndex={0}
        />
      )}
    </tbody>
  );
};
