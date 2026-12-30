import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  spacing,
  typography,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const styles = stylex.create({
  chip: {
    borderColor: colors.borderPrimary,
    borderRadius: borderRadius.full,
    borderStyle: 'solid',
    borderWidth: '1px',
    gap: spacing.xs,
    paddingInline: spacing.sm,
    alignItems: 'center',
    backgroundColor: {
      default: colors.surfaceSecondary,
      ':is(button):hover': colors.backgroundTertiary,
    },
    boxSizing: 'border-box',
    color: colors.textPrimary,
    cursor: { default: 'default', ':is(button)': 'pointer' },
    display: 'inline-flex',
    fontFamily: 'inherit',
    fontSize: typography.fontSizeSm,
    outlineColor: { default: null, ':focus-visible': colors.borderFocus },
    outlineOffset: { default: null, ':focus-visible': '2px' },
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: { default: null, ':focus-visible': '2px' },
    position: { default: null, ':is([inert])': 'absolute' },
    visibility: { default: null, ':is([inert])': 'hidden' },
    whiteSpace: 'nowrap',
    height: { default: '2rem', [touchText.coarsePointer]: '2.75rem' },
    maxWidth: { default: '100%', ':is([inert])': 'none' },
  },
  cross: {
    display: 'inline-flex',
    flexShrink: 0,
  },
  required: {
    borderColor: colors.borderPrimary,
    backgroundColor: 'transparent',
  },
  sort: {
    backgroundColor: colors.brandSecondary,
    color: colors.brandSecondaryText,
  },
  text: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    minWidth: 0,
  },
});
