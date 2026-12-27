import * as stylex from '@stylexjs/stylex';

import { useHasTableCards } from '#ui/components/Table/hooks/useHasTableCards.hook';

import type { TableCellBadgeProps } from './TableCellBadge.types';

import { styles } from './TableCellBadge.stylex';

export const TableCellBadge = ({ children, tone }: TableCellBadgeProps) => {
  const isInCard = useHasTableCards();

  return (
    <span {...stylex.props(styles.cell, isInCard && styles.cellCards)}>
      <span
        data-testid='table-cell-badge'
        title={typeof children === 'string' ? children : undefined}
        {...stylex.props(
          styles.pill,
          isInCard && styles.pillCards,
          styles.tone(tone.background, tone.text),
        )}
      >
        {children}
      </span>
    </span>
  );
};
