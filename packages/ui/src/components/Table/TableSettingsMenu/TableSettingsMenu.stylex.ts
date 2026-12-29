import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const styles = stylex.create({
  menu: {
    width: 'auto',
  },
  nothingOnPhone: {
    display: { default: 'flex', [tableCards.phone]: 'none' },
  },
  trigger: {
    outlineOffset: '-2px',
    minHeight: { default: null, [touchText.coarsePointer]: '44px' },
    minWidth: { default: null, [touchText.coarsePointer]: '44px' },
  },
  heading: {
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
  },
  signs: {
    paddingInline: spacing.sm,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    minHeight: '2.75rem',
  },
});
