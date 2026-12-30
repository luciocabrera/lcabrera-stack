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

const CHEVRON_STROKE = 'transparent 40%, currentcolor 40% 60%, transparent 60%';

export const formInputStyles = stylex.create({
  input: {
    WebkitTextFillColor: {
      default: null,
      ':disabled': colors.textTertiary,
    },
    padding: `${spacing.xs} ${spacing.sm}`,
    borderColor: {
      default: colors.borderPrimary,
      ':focus-visible': colors.borderFocus,
      ':disabled': colors.disabledText,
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
    backgroundColor: {
      default: colors.surfacePrimary,
      ':disabled': colors.disabled,
    },
    boxShadow: {
      default: 'none',
      ':focus-visible': `0 0 0 3px ${colors.brandPrimaryBackground}`,
      ':focus': `0 0 0 3px ${colors.brandPrimaryBackground}`,
    },
    boxSizing: 'border-box',
    color: {
      default: colors.textPrimary,
      ':disabled': colors.textTertiary,
    },
    cursor: {
      default: null,
      ':disabled': 'not-allowed',
    },
    fontFamily: typography.fontFamily,
    fontSize: {
      default: typography.fontSizeSm,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeSm})`,
    },
    opacity: 1,
    outlineOffset: '-2px',
    height: '2.25rem',
    width: '100%',
    '::placeholder': {
      color: colors.textSecondary,
      opacity: 1,
    },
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
    backgroundPosition: {
      default: `right calc(${spacing.sm} + 4px) center, right ${spacing.sm} center`,
      ':dir(rtl)': `left ${spacing.sm} center, left calc(${spacing.sm} + 4px) center`,
    },
    paddingBlock: 0,
    appearance: 'none',
    backgroundImage: `linear-gradient(45deg, ${CHEVRON_STROKE}), linear-gradient(-45deg, ${CHEVRON_STROKE})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: '5px 5px',
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    paddingInlineEnd: spacing.lg,
  },
});
