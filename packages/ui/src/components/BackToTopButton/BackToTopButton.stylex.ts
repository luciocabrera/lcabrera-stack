import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  easing,
  shadows,
  transitions,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  button: {
    padding: 0,
    borderColor: colors.borderPrimary,
    borderRadius: borderRadius.full,
    borderStyle: 'solid',
    borderWidth: '1px',
    outline: {
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: {
      default: colors.brandSecondary,
      ':hover': colors.brandSecondaryHover,
    },
    boxShadow: shadows.md,
    color: colors.brandSecondaryText,
    cursor: 'pointer',
    display: 'inline-flex',
    insetBlockEnd: 'max(20px, env(safe-area-inset-bottom))',
    insetInlineEnd:
      'max(20px, env(safe-area-inset-left), env(safe-area-inset-right))',
    justifyContent: 'center',
    opacity: {
      default: 0,
      ':focus': 1,
    },
    outlineOffset: {
      ':focus-visible': '2px',
    },
    position: 'fixed',
    transitionDuration: transitions.normal,
    transitionProperty: {
      default: 'opacity, translate, visibility',
      '@media (prefers-reduced-motion: reduce)': 'opacity, visibility',
    },
    transitionTimingFunction: easing.easeOut,
    translate: {
      default: '0 12px',
      ':focus': '0 0',
      '@media (prefers-reduced-motion: reduce)': '0 0',
    },
    visibility: {
      default: 'hidden',
      ':focus': 'visible',
    },
    zIndex: zIndex.sticky,
    height: '2.75rem',
    width: '2.75rem',
  },
  shown: {
    opacity: 1,
    translate: '0 0',
    visibility: 'visible',
  },
});
