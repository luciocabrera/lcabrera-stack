import * as stylex from '@stylexjs/stylex';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const filterBaseStyles = stylex.create({
  container: {
    gap: spacing.sm,
    display: 'flex',
    flexDirection: 'column',
  },
  input: {
    padding: `${spacing.xs} ${spacing.sm}`,
    borderColor: {
      default: colors.borderPrimary,
      ':focus-visible': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: '0.25rem',
    borderStyle: 'solid',
    borderWidth: '1px',
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    transition: 'border-color 0.15s ease',
    appearance: 'none',
    backgroundColor: colors.surfacePrimary,
    boxShadow: 'none !important',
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
    '::placeholder': {
      color: colors.textSecondary,
      opacity: 1,
    },
  },
  inputWrapper: {
    overflow: 'hidden',
    position: 'relative',
    height: '2.25rem',
  },
  inputGroup: {
    gap: spacing.sm,
    alignItems: 'center',
    display: 'flex',
  },
  separator: {
    color: colors.textSecondary,
    fontSize: typography.fontSizeSm,
  },
});
