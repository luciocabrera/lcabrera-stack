import * as stylex from '@stylexjs/stylex';

import {
  useHasTableCards,
  useHasTableRowLines,
  useTableGroupTree,
} from '#ui/components/Table/hooks';
import { useIsTableEmpty } from '#ui/components/Table/hooks/useIsTableEmpty.hook';
import { TableBodyRows } from '#ui/components/Table/TableBodyRows';
import { TableStaticEmptyState } from '#ui/components/Table/TableEmptyState/TableStaticEmptyState.component';

import { useGetTableIsLoading } from '../contexts/TableData/data/selectors';
import { styles } from './TableStaticBody.stylex';

export const TableStaticBody = () => {
  const hasCards = useHasTableCards();
  const hasRowLines = useHasTableRowLines();
  const isLoadingState = useGetTableIsLoading();
  const { rows } = useTableGroupTree();
  const hasNoRows = rows.length === 0;
  const isEmpty = useIsTableEmpty({ hasNoRows, isLoading: isLoadingState });
  const bodyProps = { endIndex: rows.length, isLoadingState, startIndex: 0 };

  if (hasRowLines && !hasNoRows) return <TableBodyRows {...bodyProps} />;

  return (
    <tbody
      data-testid='table-body'
      role={hasCards ? 'rowgroup' : undefined}
      {...stylex.props(styles.body, hasCards && styles.cards)}
    >
      {isEmpty ? <TableStaticEmptyState /> : <TableBodyRows {...bodyProps} />}
    </tbody>
  );
};
