import * as stylex from '@stylexjs/stylex';

import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const tableHeaderLabelStyles = stylex.create({
  button: {
    font: 'inherit',
    padding: 0,
    borderRadius: borderRadius.sm,
    borderStyle: 'none',
    borderWidth: 0,
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    appearance: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
    outlineOffset: '2px',
    minHeight: spacing.lg,
  },
  frame: {
    flex: '1',
    alignItems: 'center',
    display: 'flex',
    minWidth: 0,
  },
  sign: {
    flexShrink: 0,
    marginInlineStart: 2,
  },
  text: {
    maxWidth: 'max-content',
  },
});
