import * as stylex from '@stylexjs/stylex';

import type { TableBodyCardContentProps } from './TableBodyCardContent.types';

import { styles } from './TableBodyCardContent.stylex';

export const TableBodyCardContent = ({
  card,
  children,
}: TableBodyCardContentProps) => {
  if (card === undefined || card.slot === 'actions') return children;

  return (
    <>
      {card.slot === 'field' && (
        <span data-testid='table-card-label' {...stylex.props(styles.label)}>
          {card.label}
        </span>
      )}
      <div {...stylex.props(styles.value)}>{children}</div>
    </>
  );
};
