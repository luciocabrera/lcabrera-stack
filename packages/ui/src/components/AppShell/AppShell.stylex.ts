import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  shadows,
  spacing,
  typography,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  layout: {
    flex: '1 1 auto',
    display: 'flex',
    flexDirection: {
      default: 'row',
      '@media (max-width: 767px)': 'column',
    },
    minHeight: 0,
    minWidth: 0,
  },
  /**
   * The routed content landmark. Sits between `AppDotted` (the scroll
   * container) and `<Outlet />`, so it must stay layout-transparent: routed
   * content previously composed directly against `AppDotted`'s column flex
   * box, and several routes (e.g. `TableLayout`) size themselves with
   * `height: 100%`. A flex item with `flex: 1 1 auto` + `minHeight: 0` in a
   * column flex parent resolves to a definite height, which is what keeps
   * those percentage heights resolving instead of collapsing to `auto`.
   */
  main: {
    flex: '1 1 auto',
    outline: {
      ':focus': 'none',
    },
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
  },
  skipLink: {
    borderRadius: borderRadius.md,
    outline: {
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    overflow: 'hidden',
    paddingBlock: {
      default: 0,
      ':focus': spacing.xs,
    },
    paddingInline: {
      default: 0,
      ':focus': spacing.md,
    },
    textDecoration: 'none',
    backgroundColor: colors.surfacePrimary,
    boxShadow: shadows.md,
    clipPath: {
      default: 'inset(50%)',
      ':focus': 'none',
    },
    color: colors.textPrimary,
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSizeSm,
    fontWeight: typography.fontWeightMedium,
    insetBlockStart: spacing.md,
    insetInlineStart: spacing.md,
    outlineOffset: {
      ':focus-visible': '2px',
    },
    position: 'fixed',
    whiteSpace: 'nowrap',
    zIndex: zIndex.tooltip,
    height: {
      default: '1px',
      ':focus': 'auto',
    },
    width: {
      default: '1px',
      ':focus': 'auto',
    },
  },
});
