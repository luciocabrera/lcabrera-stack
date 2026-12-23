import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import {
  accessibility,
  baseInteractiveStyles,
  colorVariants,
} from '#ui/design-system/tokens/commons.stylex';

const localStyles = stylex.create({
  row: {
    gap: spacing.sm,
    alignItems: 'center',
    display: 'flex',
    position: 'relative',
    minWidth: 0,
  },
  button: {
    containerType: 'normal',
    flexShrink: 0,
    width: 'fit-content',
  },
  buttonFocus: {
    outline: `2px solid ${colors.borderFocus}`,
    outlineOffset: '2px',
  },
  buttonDisabled: {
    cursor: 'not-allowed',
    opacity: 0.6,
  },
  names: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
});

export const styles = {
  ...localStyles,
  button: {
    ...baseInteractiveStyles.element,
    ...colorVariants.outline,
    ...localStyles.button,
  },
  input: accessibility.visuallyHidden,
};
