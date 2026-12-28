import * as stylex from '@stylexjs/stylex';

import { borderRadius, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  avatar: {
    borderColor: colors.backgroundTertiary,
    borderRadius: borderRadius.full,
    borderStyle: 'solid',
    borderWidth: '2px',
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: colors.backgroundTertiary,
    boxShadow: `0 0 0 1px color-mix(in srgb, ${colors.borderPrimary} 40%, transparent)`,
    boxSizing: 'border-box',
    color: colors.textPrimary,
    display: 'inline-flex',
    flexShrink: 0,
    fontWeight: typography.fontWeightSemibold,
    justifyContent: 'center',
    lineHeight: 1,
    position: 'relative',
    userSelect: 'none',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
  ground: (background: string, text: string) => ({
    backgroundColor: background,
    color: text,
  }),
  picture: {
    blockSize: '100%',
    inlineSize: '100%',
    insetBlockStart: 0,
    insetInlineStart: 0,
    objectFit: 'cover',
    position: 'absolute',
  },
  ring: (color: string) => ({
    borderColor: color,
  }),
});

export const sizeStyles = stylex.create({
  lg: {
    blockSize: '4rem',
    fontSize: typography.fontSizeXl,
    inlineSize: '4rem',
  },
  md: {
    blockSize: '2.5rem',
    fontSize: typography.fontSizeSm,
    inlineSize: '2.5rem',
  },
  sm: {
    blockSize: '1.5rem',
    fontSize: `calc(${typography.fontSizeXs} * 5 / 6)`,
    inlineSize: '1.5rem',
  },
  xl: {
    blockSize: '6rem',
    fontSize: typography.fontSize3xl,
    inlineSize: '6rem',
  },
});
