import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  easing,
  spacing,
  transitions,
  typography,
} from './base.stylex';
import { colors } from './colors.stylex';
import { touchText } from './touchText.stylex';

const shimmerAnimation = stylex.keyframes({
  '0%': { transform: 'translateX(-100%)' },
  '100%': { transform: 'translateX(100%)' },
});

export const baseInteractiveStyles = stylex.create({
  element: {
    borderColor: 'transparent',
    borderStyle: 'solid',
    borderWidth: '1px', // Always 1px for consistent sizing across all variants
    gap: spacing.xs,
    outline: {
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    overflow: 'hidden',
    textDecoration: 'none',
    transition: `opacity ${transitions.fast} ${easing.easeInOut}`,
    alignItems: 'center',
    appearance: 'none',
    boxSizing: 'border-box',
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: typography.fontFamily,
    fontWeight: typography.fontWeightMedium,
    justifyContent: 'center',
    opacity: {
      default: 1,
      ':hover': 0.85,
    },
    outlineOffset: {
      ':focus-visible': '2px',
    },
    position: 'relative',
    userSelect: 'none',
    width: '100%',
  },

  collapsible: {
    containerType: 'inline-size',
  },

  label: {
    flex: '1 1 auto',
    marginInline: `calc(-1 * ${spacing.xxs})`,
    overflow: 'hidden',
    paddingInline: spacing.xxs,
    display: 'block',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  labelCollapsible: {
    clipPath: {
      default: 'none',
      '@container (max-width: 60px)': 'inset(50%)',
    },
    position: {
      default: 'static',
      '@container (max-width: 60px)': 'absolute',
    },
    height: {
      default: 'auto',
      '@container (max-width: 60px)': '1px',
    },
    width: {
      default: 'auto',
      '@container (max-width: 60px)': '1px',
    },
  },

  icon: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'center',
    height: 20,
    width: 20,
  },
});

export const rippleBase = stylex.create({
  ripple: {
    backgroundPosition: 'center',
    transition: {
      default: 'background-size 0.8s, background-image 0.8s',
      ':active': 'background-size 0s, background-image 0s',
    },
    backgroundSize: {
      default: '0%',
      ':hover': '15000%',
      ':active': '100%',
    },
  },
});

export const colorVariants = stylex.create({
  'danger-ghost': {
    borderColor: 'transparent',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.error,
    },
    backgroundImage: 'none',
    color: {
      default: colors.textSecondary,
      ':hover': colors.errorText,
    },
  },

  error: {
    borderColor: colors.error,
    backgroundColor: colors.error,
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, oklch(100% 0 0 / 0.2) 1%, transparent 1%)`,
    },
    color: colors.errorText,
  },

  ghost: {
    borderColor: 'transparent',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.hover,
    },
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, transparent 1%, ${colors.hover} 1%)`,
    },
    color: colors.textPrimary,
  },

  outline: {
    borderColor: colors.borderPrimary,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.hover,
    },
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, transparent 1%, ${colors.hover} 1%)`,
    },
    color: colors.textPrimary,
  },

  primary: {
    borderColor: colors.borderPrimary,
    backgroundColor: colors.brandSecondary,
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, ${colors.hover} 1%, transparent 1%)`,
    },
    color: colors.brandSecondaryText,
  },

  secondary: {
    borderColor: colors.brandSecondary,
    backgroundColor: colors.brandSecondary,
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, oklch(100% 0 0 / 0.2) 1%, transparent 1%)`,
    },
    color: colors.brandSecondaryText,
  },

  success: {
    borderColor: colors.success,
    backgroundColor: colors.success,
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, oklch(100% 0 0 / 0.2) 1%, transparent 1%)`,
    },
    color: colors.successText,
  },

  warning: {
    borderColor: colors.warning,
    backgroundColor: colors.warning,
    backgroundImage: {
      default: 'none',
      ':hover': `radial-gradient(circle, oklch(0% 0 0 / 0.1) 1%, transparent 1%)`,
    },
    color: colors.warningText,
  },
});

export const overlayStyles = stylex.create({
  linear: {
    backgroundImage: colors.gradientLinearBackground,
  },
  radial: {
    backgroundImage: colors.gradientRadialBackground,
  },
  overlay: {
    inset: 0,
    backgroundColor: colors.backgroundPrimary,
    filter: colors.glassBackdropFilterPrimary,
    mixBlendMode: 'screen',
    opacity: colors.gradientOpacitySecondary,
    pointerEvents: 'none',
    position: 'absolute',
    // zIndex: -10,
    height: '100%',
    width: '100%',
  },
  overlayParent: {
    backgroundColor: 'transparent',
    isolation: 'isolate',
  },
});

const sizeDimensions = {
  embedded: {
    borderRadius: borderRadius.sm,
    fontSize: typography.fontSizeXs,
    height: spacing.lg,
  },
  lg: {
    borderRadius: borderRadius.lg,
    fontSize: typography.fontSizeLg,
    height: spacing.xxl,
  },
  md: {
    borderRadius: borderRadius.md,
    fontSize: typography.fontSizeMd,
    height: '2.5rem',
  },
  mini: {
    borderRadius: borderRadius.sm,
    fontSize: typography.fontSizeSm,
    height: '1.75rem',
  },
  sm: {
    borderRadius: borderRadius.sm,
    fontSize: typography.fontSizeSm,
    height: spacing.xl,
  },
} as const;

export const sizeVariants = stylex.create({
  embedded: {
    ...sizeDimensions.embedded,
    paddingBlock: spacing.xxs,
    paddingInline: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizeDimensions.embedded.height,
    minWidth: sizeDimensions.embedded.height,
    width: sizeDimensions.embedded.height,
  },

  lg: {
    ...sizeDimensions.lg,
    paddingBlock: spacing.md,
    paddingInline: spacing.lg,
    minHeight: sizeDimensions.lg.height,
  },

  md: {
    ...sizeDimensions.md,
    paddingBlock: spacing.sm,
    paddingInline: spacing.md,
    minHeight: sizeDimensions.md.height,
  },

  sm: {
    ...sizeDimensions.sm,
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    minHeight: sizeDimensions.sm.height,
  },

  mini: {
    ...sizeDimensions.mini,
    paddingBlock: spacing.xs,
    paddingInline: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizeDimensions.mini.height,
    minWidth: sizeDimensions.mini.height,
    width: sizeDimensions.mini.height,
  },
});

export const controlSizeVariants = stylex.create({
  embedded: {
    ...sizeDimensions.embedded,
    paddingBlock: 0,
    paddingInline: spacing.xxs,
    fontSize: {
      default: typography.fontSizeXs,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeXs})`,
    },
  },
  lg: {
    ...sizeDimensions.lg,
    paddingBlock: spacing.sm,
    paddingInline: spacing.md,
    fontSize: {
      default: typography.fontSizeLg,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeLg})`,
    },
  },
  md: {
    ...sizeDimensions.md,
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    fontSize: {
      default: typography.fontSizeMd,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeMd})`,
    },
  },
  mini: {
    ...sizeDimensions.mini,
    paddingBlock: 0,
    paddingInline: spacing.xs,
    fontSize: {
      default: typography.fontSizeSm,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeSm})`,
    },
  },
  sm: {
    ...sizeDimensions.sm,
    paddingBlock: spacing.xxs,
    paddingInline: spacing.xs,
    fontSize: {
      default: typography.fontSizeSm,
      [touchText.coarsePointer]: `max(${touchText.minFontSize}, ${typography.fontSizeSm})`,
    },
  },
});

export const orientationVariants = stylex.create({
  horizontal: {
    justifyContent: 'center',
  },

  vertical: {
    justifyContent: 'flex-start',
  },
});

export const skeleton = stylex.create({
  /** Loading overlay container for shimmer effect (absolute, covers parent) */
  loadingOverlay: {
    borderRadius: borderRadius.sm,
    insetBlock: spacing.xxs,
    insetInline: 0,
    overflow: 'hidden',
    backgroundColor: `color-mix(in srgb, ${colors.hover} 50%, transparent)`,
    position: 'absolute',
    zIndex: 1,
  },
  /** Inline skeleton bar placeholder (flow-based, for skeleton-only rows) */
  placeholderBar: {
    borderRadius: borderRadius.sm,
    flex: '1',
    overflow: 'hidden',
    backgroundColor: `color-mix(in srgb, ${colors.hover} 50%, transparent)`,
    pointerEvents: 'none',
    position: 'relative',
    height: `calc(2rem - ${spacing.xxs} * 2)`,
  },
  /** Shimmer wave that moves across the overlay */
  shimmerWave: {
    animationDuration: '1.5s',
    animationIterationCount: 'infinite',
    animationName: shimmerAnimation,
    animationTimingFunction: 'ease-in-out',
    backgroundImage: `linear-gradient(90deg, transparent 0%, ${colors.surfacePrimary} 50%, transparent 100%)`,
    display: 'block',
    pointerEvents: 'none',
    height: '100%',
    width: '100%',
  },
});

export const accessibility = stylex.create({
  /**
   * Removed from the visual layout, kept in the accessibility tree — for text
   * that carries what a glyph alone cannot be relied on to say.
   *
   * `clip-path` rather than `display: none` or `visibility: hidden`, both of
   * which take the element out of the accessibility tree along with the layout.
   * The 1px box with `overflow: hidden` is what keeps it out of the flow
   * without a screen reader skipping it.
   */
  visuallyHidden: {
    padding: 0,
    borderWidth: 0,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    position: 'absolute',
    whiteSpace: 'nowrap',
    height: '1px',
    width: '1px',
  },
  visuallyHiddenUntilFocused: {
    padding: 0,
    borderWidth: 0,
    overflow: 'hidden',
    clipPath: {
      default: 'inset(50%)',
      ':focus': 'none',
    },
    position: 'absolute',
    whiteSpace: 'nowrap',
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

// parent
// mix-blend-mode: screen;
// background-size: auto;
// padding: 0;
// margin: 0;
// inset: 2;
// background-image: linear-gradient(90deg, #5991ff, #5918ff, #9000ff);

// child
//     inset: 1px;
// background: black;
// /* height: 100%; */
// /* width: 100%; */
// display: flex;
// align-items: center;
// justify-content: center;
// /* border: 2px solid transparent; */
// position: absolute;
// border-radius: 8px;
