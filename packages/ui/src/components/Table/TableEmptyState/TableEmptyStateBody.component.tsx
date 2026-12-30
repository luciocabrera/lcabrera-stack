import * as stylex from '@stylexjs/stylex';

import { NoDataDescriptive } from '#ui/components/Icons';
import { useGetTableIsLoading } from '#ui/components/Table/contexts/TableData/data/selectors';

import { styles } from './TableEmptyState.stylex';
import { TableEmptyStateAction } from './TableEmptyStateAction/TableEmptyStateAction.component';
import { TableEmptyStateMessage } from './TableEmptyStateMessage/TableEmptyStateMessage.component';

export const TableEmptyStateBody = () => {
  const isLoading = useGetTableIsLoading();

  return (
    <div
      aria-busy={isLoading}
      {...stylex.props(styles.content, isLoading && styles.contentBusy)}
    >
      <div {...stylex.props(styles.illustration)}>
        <NoDataDescriptive />
      </div>
      <TableEmptyStateMessage />
      <TableEmptyStateAction />
    </div>
  );
};
