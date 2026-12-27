import * as stylex from '@stylexjs/stylex';

import {
  easing,
  spacing,
  transitions,
  typography,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  chevron: {
    transition: `transform ${transitions.fast} ${easing.easeInOut}`,
    display: 'flex',
    transform: 'rotate(90deg)',
  },
  chevronFolded: {
    transform: 'none',
  },
  chevronSlot: {
    marginInlineStart: 'auto',
    order: 1,
  },
  current: {
    borderColor: colors.brandPrimaryCardText,
    backgroundColor: colors.brandPrimaryBackground,
    color: colors.brandPrimaryCardText,
  },
  heading: {
    color: colors.textSecondary,
    fontSize: typography.fontSizeXs,
    fontWeight: typography.fontWeightSemibold,
  },
  plain: {
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
  },
  toggle: {
    justifyContent: 'flex-start',
    opacity: 1,
    textAlign: 'start',
    width: '100%',
  },
});
