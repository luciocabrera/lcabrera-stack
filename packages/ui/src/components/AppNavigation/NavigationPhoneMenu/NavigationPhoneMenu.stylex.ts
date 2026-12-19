import * as stylex from '@stylexjs/stylex';

import {
  shadows,
  spacing,
  typography,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

const BAR_HEIGHT = '3.5rem';

export const styles = stylex.create({
  bar: {
    gap: spacing.md,
    paddingInline: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.backgroundPrimary,
    boxSizing: 'border-box',
    display: {
      default: 'none',
      '@media (max-width: 767px)': 'flex',
    },
    flexShrink: 0,
    justifyContent: 'space-between',
    position: 'relative',
    zIndex: zIndex.sticky,
    borderBottomColor: colors.borderPrimary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    height: BAR_HEIGHT,
  },
  menu: {
    insetInline: 0,
    backgroundColor: colors.backgroundPrimary,
    boxShadow: shadows.xl,
    display: 'flex',
    flexDirection: 'column',
    position: 'absolute',
    borderBottomColor: colors.borderPrimary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    maxHeight: `calc(100dvh - ${BAR_HEIGHT})`,
    top: '100%',
  },
  overlay: {
    insetInline: 0,
    backgroundColor: colors.overlay,
    cursor: 'pointer',
    display: {
      default: 'none',
      '@media (max-width: 767px)': 'block',
    },
    position: 'fixed',
    zIndex: zIndex.dropdown,
    bottom: 0,
    top: BAR_HEIGHT,
  },
  title: {
    overflow: 'hidden',
    color: colors.textPrimary,
    fontSize: typography.fontSizeXl,
    fontWeight: typography.fontWeightSemibold,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  toggle: {
    flexShrink: 0,
    width: '2.5rem',
  },
});
