import * as stylex from '@stylexjs/stylex';

import { borderRadius } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  empty: {
    backgroundImage: `linear-gradient(to top right, transparent calc(50% - 1px), ${colors.textSecondary} calc(50% - 1px), ${colors.textSecondary} calc(50% + 1px), transparent calc(50% + 1px))`,
  },
  fill: (color: string) => ({
    backgroundColor: color,
  }),
  swatch: {
    borderColor: `color-mix(in srgb, ${colors.borderPrimary} 40%, transparent)`,
    borderRadius: borderRadius.full,
    borderStyle: 'solid',
    borderWidth: '1px',
    blockSize: '1.25rem',
    boxSizing: 'border-box',
    display: 'inline-block',
    flexShrink: 0,
    forcedColorAdjust: 'none',
    inlineSize: '1.25rem',
    verticalAlign: 'middle',
  },
});
