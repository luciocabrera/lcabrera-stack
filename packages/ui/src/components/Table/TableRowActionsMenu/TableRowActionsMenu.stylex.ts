import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  // Layout only — the rule above this group is a TableActionsPopoverSeparator.
  // Consumer-supplied nodes arrive as an opaque ReactNode, so this group stacks
  // them the way the built-in items are stacked rather than leaving them to
  // whatever display the caller's markup happens to have.
  customActions: {
    gap: spacing.xxs,
    display: 'flex',
    flexDirection: 'column',
  },
  danger: {
    color: { default: colors.errorCardText, ':hover': colors.errorCardText },
  },
  menuReason: {
    paddingInline: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.fontSizeXs,
    maxWidth: '20rem',
  },
  menuTrigger: {
    height: { default: null, [tableCards.narrow]: '44px' },
    width: { default: null, [tableCards.narrow]: '44px' },
  },
  single: {
    minHeight: { default: null, [tableCards.narrow]: '44px' },
    width: 'auto',
  },
  singleFitsText: {
    containerType: 'normal',
  },
  singleReason: {
    overflow: 'hidden',
    clipPath: { default: 'inset(50%)', [tableCards.narrow]: 'none' },
    color: colors.textSecondary,
    display: 'block',
    fontSize: typography.fontSizeXs,
    position: { default: 'absolute', [tableCards.narrow]: 'static' },
    height: { default: '1px', [tableCards.narrow]: 'auto' },
    width: { default: '1px', [tableCards.narrow]: 'auto' },
  },
  unavailable: {
    cursor: 'not-allowed',
    opacity: 0.6,
  },
});
