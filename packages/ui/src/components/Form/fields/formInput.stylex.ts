import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  easing,
  spacing,
  transitions,
  typography,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const formInputStyles = stylex.create({
  input: {
    padding: `${spacing.xs} ${spacing.sm}`,
    borderColor: {
      default: colors.borderPrimary,
      ':focus-visible': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: borderRadius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    transition: `border-color ${transitions.fast} ${easing.easeInOut}, box-shadow ${transitions.fast} ${easing.easeInOut}`,
    appearance: 'none',
    backgroundColor: colors.surfacePrimary,
    boxShadow: {
      default: 'none',
      ':focus-visible': `0 0 0 3px ${colors.brandPrimaryBackground}`,
      ':focus': `0 0 0 3px ${colors.brandPrimaryBackground}`,
    },
    boxSizing: 'border-box',
    color: colors.textPrimary,
    fontFamily: typography.fontFamily,
    fontSize: {
      default: typography.fontSizeSm,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeSm})`,
    },
    outlineOffset: '-2px',
    height: '2.25rem',
    width: '100%',
  },
  invalid: {
    borderColor: colors.errorCardText,
  },
  inputWrapper: {
    position: 'relative',
    height: '2.25rem',
  },
  field: {
    gap: spacing.xxs,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  select: {
    padding: {
      default: `${spacing.xs} ${spacing.sm}`,
      [touchText.coarsePointer]: `${spacing.xxs} ${spacing.sm}`,
    },
    appearance: 'auto',
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
  },
});
