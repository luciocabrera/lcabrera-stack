import * as stylex from '@stylexjs/stylex';

import {
  easing,
  shadows,
  transitions,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

import {
  SIDE_PANEL_MAX_WIDTH_RATIO,
  SIDE_PANEL_MIN_WIDTH,
} from './SidePanel.constants';

const baseStyles = stylex.create({
  dialog: {
    margin: 0,
    padding: 0,
    borderColor: 'transparent',
    borderStyle: 'none',
    borderWidth: 0,
    overflow: 'hidden',
    overscrollBehavior: 'contain',
    transition: {
      default: 'none',
      '@media (prefers-reduced-motion: no-preference)': `transform ${transitions.normal} ${easing.easeInOut}, display ${transitions.normal} ${easing.easeInOut} allow-discrete, overlay ${transitions.normal} ${easing.easeInOut} allow-discrete`,
    },
    // The glass surface itself is `surfaceStyles.glassPanel`, composed ahead of
    // these styles by both delegates rather than inlined here — so the panel
    // and the table actions popover cannot drift apart.
    boxShadow: shadows.xl,
    containerName: 'side-panel',
    containerType: 'inline-size',
    display: {
      '[open]': 'flex',
      default: 'none',
    },
    flexDirection: 'column',
    position: 'fixed',
    zIndex: zIndex.sticky,
    bottom: 0,
    height: '100dvh',
    maxHeight: 'none',
    top: 0,
  },

  viewportCap: {
    boxSizing: 'border-box',
    maxWidth: '100%',
  },

  pinned: {
    overflow: 'hidden',
    overscrollBehavior: 'auto',
    boxShadow: shadows.xl,
    display: 'flex',
    flexShrink: 0,
    position: 'relative',
    transform: 'translateX(0)',
    zIndex: 'auto',
    borderLeftColor: colors.borderPrimary,
    borderLeftStyle: 'solid',
    borderLeftWidth: '1px',
    height: '100%',
  },

  withBackdrop: {
    '::backdrop': {
      overflow: 'hidden',
      overscrollBehavior: 'contain',
      transition: `opacity ${transitions.normal} ${easing.easeInOut}`,
      backgroundColor: colors.overlay,
    },
  },

  withoutBackdrop: {
    '::backdrop': {
      backgroundColor: 'transparent',
    },
  },

  content: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '100%',
  },
});

const positionVariants = stylex.create({
  left: {
    transform: {
      '[open]': {
        '@starting-style': 'translateX(-100%)',
        default: 'translateX(0)',
      },
      default: 'translateX(-100%)',
    },
    borderRightStyle: 'solid',
    borderRightWidth: '1px',
    left: 0,
    right: 'auto',
  },

  right: {
    transform: {
      '[open]': {
        '@starting-style': 'translateX(100%)',
        default: 'translateX(0)',
      },
      default: 'translateX(100%)',
    },
    borderLeftStyle: 'solid',
    borderLeftWidth: '1px',
    left: 'auto',
    right: 0,
  },
});

const widthVariants = stylex.create({
  resized: (width: number) => ({
    width: `max(${SIDE_PANEL_MIN_WIDTH}px, min(${width}px, ${SIDE_PANEL_MAX_WIDTH_RATIO * 100}vw))`,
  }),
});

const sizeVariants = stylex.create({
  lg: {
    width: '32rem', // 512px
  },
  md: {
    width: '26rem', // 416px
  },
  rail: {
    width: '4.5rem', // 72px
  },
  sm: {
    width: '20rem', // 320px
  },
  xs: {
    width: '16rem', // 256px
  },
  xxs: {
    width: '2.5rem', // 40px
  },
});

export const sidePanelStyles = {
  base: baseStyles.dialog,
  pinned: baseStyles.pinned,
  viewportCap: baseStyles.viewportCap,
  withBackdrop: baseStyles.withBackdrop,
  withoutBackdrop: baseStyles.withoutBackdrop,
  content: baseStyles.content,
  position: positionVariants,
  size: sizeVariants,
  width: widthVariants,
};
