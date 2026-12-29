import * as stylex from '@stylexjs/stylex';

import { borderRadius } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  disabled: {
    cursor: 'not-allowed',
    opacity: 0.6,
    touchAction: 'auto',
  },
  frame: {
    borderRadius: borderRadius.md,
    outline: {
      default: 'none',
      ':has(:focus-visible)': `2px solid ${colors.borderFocus}`,
    },
    outlineOffset: '2px',
    position: 'relative',
  },
  handle: {
    cursor: { default: 'grab', ':active': 'grabbing' },
    display: 'block',
    // The whole gesture moves the image, so the page does not scroll with it.
    touchAction: 'none',
    userSelect: 'none',
  },
  image: {
    pointerEvents: 'none',
  },
  round: {
    borderRadius: '50%',
  },
});
