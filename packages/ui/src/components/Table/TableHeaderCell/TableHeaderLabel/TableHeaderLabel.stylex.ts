import * as stylex from '@stylexjs/stylex';

import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const tableHeaderLabelStyles = stylex.create({
  button: {
    font: 'inherit',
    borderRadius: borderRadius.sm,
    borderStyle: 'none',
    borderWidth: 0,
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    paddingBlock: 0,
    alignSelf: 'stretch',
    appearance: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
    marginInlineStart: `calc(-1 * ${spacing.xxs})`,
    outlineOffset: '-2px',
    paddingInlineEnd: 0,
    paddingInlineStart: spacing.xxs,
    textDecorationLine: {
      default: 'none',
      ':hover': { default: 'none', '@media (hover: hover)': 'underline' },
    },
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
