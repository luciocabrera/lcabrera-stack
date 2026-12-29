import * as stylex from '@stylexjs/stylex';

import { borderRadius } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  frame: (aspectRatio: number) => ({
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    aspectRatio,
    backgroundColor: colors.backgroundTertiary,
    display: 'block',
    flexShrink: 0,
    inlineSize: '100%',
    position: 'relative',
  }),
  image: {
    opacity: 0,
    position: 'absolute',
    userSelect: 'none',
    maxWidth: 'none',
  },
  // The image keeps its own left and right in a page read from right to left.
  placed: (left: string, top: string, width: string, height: string) => ({
    opacity: 1,
    height,
    left,
    top,
    width,
  }),
  round: {
    borderRadius: '50%',
  },
});
