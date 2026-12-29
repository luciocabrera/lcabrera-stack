import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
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
  signsBox: {
    margin: 0,
  },
  signs: {
    borderRadius: borderRadius.sm,
    gap: spacing.sm,
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    alignItems: 'center',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.backgroundSecondary,
    },
    cursor: 'pointer',
    display: 'flex',
    minHeight: '2.75rem',
  },
  signsDisabled: {
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
    cursor: 'not-allowed',
  },
});
