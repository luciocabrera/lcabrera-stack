import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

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
  control: {
    opacity: { default: 1, ':disabled': 0.6 },
  },
  danger: {
    color: { default: colors.errorCardText, ':hover': colors.errorCardText },
  },
  menuItem: {
    minHeight: {
      default: '40px',
      [tableCards.narrow]: '44px',
      [touchText.coarsePointer]: '44px',
    },
  },
  menuReason: {
    paddingInline: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.fontSizeXs,
    maxWidth: '20rem',
  },
  menuReasonBesideIcon: {
    paddingInlineStart: `calc(${spacing.sm} + 1rem + ${spacing.xs})`,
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
  singleTooltip: {
    display: { default: null, [tableCards.narrow]: 'none' },
  },
  unavailable: {
    cursor: 'not-allowed',
    opacity: 0.6,
  },
});
