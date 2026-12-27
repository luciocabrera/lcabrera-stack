import * as stylex from '@stylexjs/stylex';

import { useGetPinnedColumnPartition } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useHasTableCards } from '#ui/components/Table/hooks/useHasTableCards.hook';
import { countRenderedColumns } from '#ui/components/Table/utils/countRenderedColumns.util';

import type { TableSpanningCellProps } from './TableSpanningCell.types';

import { styles } from './TableSpanningCell.stylex';

export const TableSpanningCell = ({
  children,
  customStylex,
}: TableSpanningCellProps) => {
  const colSpan = countRenderedColumns(useGetPinnedColumnPartition());
  const hasCards = useHasTableCards();

  return (
    <td
      colSpan={colSpan}
      role={hasCards ? 'cell' : undefined}
      {...stylex.props(customStylex, hasCards && styles.cards)}
    >
      {children}
    </td>
  );
};
