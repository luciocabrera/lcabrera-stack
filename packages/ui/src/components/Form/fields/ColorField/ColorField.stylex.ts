import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  spacing,
  typography,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  chooser: {
    gap: spacing.xs,
    alignItems: 'center',
    color: colors.textPrimary,
    cursor: 'pointer',
    display: 'inline-flex',
    fontSize: typography.fontSizeSm,
    fontWeight: typography.fontWeightMedium,
  },
  chooserDisabled: {
    color: colors.textTertiary,
    cursor: 'not-allowed',
  },
  chooserInput: {
    padding: 0,
    borderColor: colors.borderPrimary,
    borderRadius: borderRadius.sm,
    borderStyle: 'solid',
    borderWidth: '1px',
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.brandPrimaryCardText}`,
    },
    backgroundColor: 'transparent',
    blockSize: '2.75rem',
    boxSizing: 'border-box',
    cursor: 'inherit',
    inlineSize: '2.75rem',
    outlineOffset: '2px',
  },
  chooserInputDisabled: {
    borderColor: colors.disabledText,
    opacity: 0.5,
  },
  fieldset: {
    margin: 0,
    padding: 0,
    borderStyle: 'none',
    minInlineSize: 0,
  },
  footer: {
    gap: spacing.md,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    marginBlockStart: spacing.sm,
  },
  preview: {
    borderColor: `color-mix(in srgb, ${colors.borderPrimary} 40%, transparent)`,
    borderRadius: borderRadius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    overflow: 'hidden',
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    fontSize: typography.fontSizeSm,
    fontWeight: typography.fontWeightSemibold,
    maxInlineSize: '100%',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  previewColors: (background: string, text: string) => ({
    backgroundColor: background,
    color: text,
  }),
});
