import * as stylex from '@stylexjs/stylex';

import { borderRadius } from '#ui/design-system/tokens/base.stylex';
import {
  baseInteractiveStyles,
  colorVariants,
  orientationVariants,
  overlayStyles,
  rippleBase,
  sizeVariants,
  skeleton,
} from '#ui/design-system/tokens/commons.stylex';

const buttonSpecificStyles = stylex.create({
  button: {
    containerName: 'button',
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    opacity: {
      default: 0.9,
      ':disabled': 0.6,
    },
    width: '100%',
  },
  iconOnly: {
    gap: 0,
    justifyContent: 'center',
  },
  busyState: {
    opacity: {
      ':disabled': 1,
    },
  },
  labelHidden: {
    display: 'none',
  },
  overlayHost: {
    isolation: 'isolate',
  },
  overlayOverwrite: {
    backgroundColor: 'transparent',
    filter: null,
  },
});

const loadingStyles = stylex.create({
  overlay: {
    borderRadius: borderRadius.md,
    insetBlock: 0,
    insetInline: 0,
  },
});

export const buttonStyles = {
  base: {
    ...baseInteractiveStyles.element,
    ...buttonSpecificStyles.button,
    ...rippleBase.ripple,
  },
  variant: colorVariants,
  collapsible: baseInteractiveStyles.collapsible,
  icon: baseInteractiveStyles.icon,
  iconOnly: buttonSpecificStyles.iconOnly,
  busyState: buttonSpecificStyles.busyState,
  label: baseInteractiveStyles.label,
  labelCollapsible: baseInteractiveStyles.labelCollapsible,
  labelHidden: buttonSpecificStyles.labelHidden,
  orientation: orientationVariants,
  overlay: overlayStyles.overlay,
  overlayHost: buttonSpecificStyles.overlayHost,
  linear: overlayStyles.linear,
  busyOverlay: [skeleton.loadingOverlay, loadingStyles.overlay],
  busyWave: skeleton.shimmerWave,
  overlayOverwrite: buttonSpecificStyles.overlayOverwrite,
  size: sizeVariants,
};
