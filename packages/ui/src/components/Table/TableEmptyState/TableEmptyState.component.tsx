import * as stylex from '@stylexjs/stylex';

import { useGetPinnedColumnPartition } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useTableContainerRef } from '#ui/components/Table/contexts/TableWrapper';
import { useTableHeaderHeight } from '#ui/components/Table/hooks/useTableHeaderHeight.hook';
import { useElementSize } from '#ui/hooks';

import { styles } from './TableEmptyState.stylex';
import { TableEmptyStateBody } from './TableEmptyStateBody.component';

export const TableEmptyState = () => {
  const { centerCols, leftPinnedCols, rightPinnedCols } =
    useGetPinnedColumnPartition();

  const containerRef = useTableContainerRef();
  const { height: containerHeight, width } = useElementSize({
    ref: containerRef,
  });

  const headerHeight = useTableHeaderHeight({ containerRef });

  const colSpan =
    leftPinnedCols.length + centerCols.length + rightPinnedCols.length;
  const viewportHeight =
    containerHeight > 0 ? Math.max(0, containerHeight - headerHeight) : 0;

  return (
    <tr {...stylex.props(styles.row)}>
      <td colSpan={colSpan} {...stylex.props(styles.cell)}>
        <div {...stylex.props(styles.viewport(viewportHeight, width))}>
          <TableEmptyStateBody />
        </div>
      </td>
    </tr>
  );
};
