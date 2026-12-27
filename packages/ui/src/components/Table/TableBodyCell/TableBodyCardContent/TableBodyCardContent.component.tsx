import * as stylex from '@stylexjs/stylex';

import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { TableBodyCardContentProps } from './TableBodyCardContent.types';

import { styles } from './TableBodyCardContent.stylex';

export const TableBodyCardContent = ({
  card,
  children,
  isLabelInContent,
}: TableBodyCardContentProps) => {
  if (card === undefined || card.slot === 'actions') return children;

  return (
    <>
      {(card.slot === 'field' || card.slot === 'full') && (
        <span
          aria-hidden={isLabelInContent || undefined}
          data-testid='table-card-label'
          {...stylex.props(
            styles.label,
            card.slot === 'full' && accessibility.visuallyHidden,
          )}
        >
          {card.label}
        </span>
      )}
      <div {...stylex.props(styles.value)}>{children}</div>
    </>
  );
};
