import * as stylex from '@stylexjs/stylex';

import { useHasTableCards } from '#ui/components/Table/hooks/useHasTableCards.hook';
import { tableBodyCellStyles } from '#ui/components/Table/TableBodyCell/TableBodyCell.stylex';

import type { TableCellTextProps } from './TableCellText.types';

import { styles } from './TableCellText.stylex';

export const TableCellText = ({
  children,
  isMonospace = false,
  weight = 'regular',
}: TableCellTextProps) => {
  const isInCard = useHasTableCards();

  return (
    <span
      title={typeof children === 'string' ? children : undefined}
      {...stylex.props(
        tableBodyCellStyles.textContent,
        isInCard && tableBodyCellStyles.textContentCards,
        isMonospace && styles.monospace,
        weight === 'bold' && styles.bold,
      )}
    >
      {children}
    </span>
  );
};
