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
  current: {
    borderColor: colors.brandPrimaryCardText,
    backgroundColor: colors.brandPrimaryBackground,
    color: colors.brandPrimaryCardText,
  },
  plain: {
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.fontSizeSm,
    fontWeight: typography.fontWeightSemibold,
  },
  toggle: {
    fontWeight: typography.fontWeightSemibold,
    justifyContent: 'flex-start',
    textAlign: 'start',
    width: '100%',
  },
});
