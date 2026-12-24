/**
 * The style recipe for a header band that stays at the top of a document-scrolled page
 * and compacts over the first stretch of the document's scroll, with no script.
 * Every animated hook composes `compaction.timeline`, which runs its animation on the
 * root scroller from scroll 0 to the compaction distance.
 */

import * as stylex from '@stylexjs/stylex';

import {
  backdropBlur,
  borderRadius,
  shadows,
  spacing,
  typography,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

const SCROLL_DRIVEN =
  '@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))';
const MOTION_ALLOWED = '@media (prefers-reduced-motion: no-preference)';
const PHONE = '@media (max-width: 767px)';

const COMPACTION_DISTANCE = '120px';

const FULL_ROW = spacing.xxxl;
const COMPACT_ROW = spacing.xxl;
const SECONDARY_ROW = spacing.xxl;
const COMPACT_CONTROL = spacing.xl;
const ANCHOR_GAP = spacing.md;

const COMPACT_BACKGROUND = `color-mix(in srgb, ${colors.backgroundPrimary} 86%, transparent)`;
const COMPACT_SHADOW = `0 1px 0 ${colors.borderSecondary}, 0 12px 24px -20px ${colors.textPrimary}`;

const bandColours = stylex.keyframes({
  from: { backgroundColor: 'transparent', boxShadow: 'none' },
  to: { backgroundColor: COMPACT_BACKGROUND, boxShadow: COMPACT_SHADOW },
});

const rowCompact = stylex.keyframes({
  to: { minHeight: COMPACT_ROW },
});

const titleCompact = stylex.keyframes({
  to: { fontSize: typography.fontSizeLg },
});

const controlCompact = stylex.keyframes({
  to: { height: COMPACT_CONTROL, minHeight: COMPACT_CONTROL },
});

const secondaryRowFold = stylex.keyframes({
  to: {
    paddingBlock: 0,
    opacity: 0,
    visibility: 'hidden',
    height: 0,
    minHeight: 0,
  },
});

const compaction = stylex.create({
  timeline: {
    // eslint-disable-next-line @stylexjs/valid-styles -- false positive, case FP-0009: animation-range is valid CSS that StyleX compiles; the plugin's allowlist lacks it
    animationRange: `0px ${COMPACTION_DISTANCE}`,
    animationDuration: 'auto',
    animationFillMode: 'both',
    animationTimeline: 'scroll(root)',
    animationTimingFunction: 'linear',
  },
});

const hooks = stylex.create({
  band: {
    animationName: {
      [SCROLL_DRIVEN]: bandColours,
      default: 'none',
    },
    backdropFilter: `saturate(1.4) ${backdropBlur.floating}`,
    backgroundColor: COMPACT_BACKGROUND,
    boxShadow: COMPACT_SHADOW,
    position: 'sticky',
    zIndex: zIndex.sticky,
    top: 0,
  },
  container: {
    overflowAnchor: 'none',
  },
  control: {
    animationName: {
      [SCROLL_DRIVEN]: {
        [MOTION_ALLOWED]: controlCompact,
        default: 'none',
      },
      default: 'none',
    },
  },
  foldOnCompact: {
    overflow: 'clip',
    animationName: {
      [SCROLL_DRIVEN]: {
        [MOTION_ALLOWED]: {
          [PHONE]: secondaryRowFold,
          default: 'none',
        },
        default: 'none',
      },
      default: 'none',
    },
    boxSizing: 'border-box',
    height: SECONDARY_ROW,
  },
  root: {
    scrollPaddingBlockStart: `calc(${FULL_ROW} + ${ANCHOR_GAP})`,
  },
  rootWithSecondaryRow: {
    scrollPaddingBlockStart: `calc(${FULL_ROW} + ${SECONDARY_ROW} + ${ANCHOR_GAP})`,
  },
  row: {
    gap: spacing.sm,
    paddingBlock: spacing.xxs,
    paddingInline: {
      [PHONE]: spacing.md,
      default: spacing.lg,
    },
    alignItems: 'center',
    animationName: {
      [SCROLL_DRIVEN]: {
        [MOTION_ALLOWED]: rowCompact,
        default: 'none',
      },
      default: 'none',
    },
    boxSizing: 'border-box',
    display: 'flex',
    justifyContent: 'space-between',
    minHeight: FULL_ROW,
  },
  skipLink: {
    borderRadius: borderRadius.md,
    paddingBlock: {
      default: null,
      ':focus': spacing.xs,
    },
    paddingInline: {
      default: null,
      ':focus': spacing.md,
    },
    backgroundColor: colors.backgroundPrimary,
    boxShadow: shadows.md,
    color: colors.textPrimary,
    insetInlineStart: spacing.md,
    position: 'fixed',
    zIndex: zIndex.tooltip,
    top: spacing.md,
  },
  title: {
    margin: 0,
    overflow: 'hidden',
    animationName: {
      [SCROLL_DRIVEN]: {
        [MOTION_ALLOWED]: titleCompact,
        default: 'none',
      },
      default: 'none',
    },
    fontSize: {
      [PHONE]: typography.fontSizeXl,
      default: typography.fontSize2xl,
    },
    lineHeight: typography.lineHeightTight,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
});

export const stickyHeaderStyles = {
  band: [compaction.timeline, hooks.band],
  container: hooks.container,
  control: [compaction.timeline, hooks.control],
  foldOnCompact: [compaction.timeline, hooks.foldOnCompact],
  root: hooks.root,
  rootWithSecondaryRow: hooks.rootWithSecondaryRow,
  row: [compaction.timeline, hooks.row],
  skipLink: hooks.skipLink,
  title: [compaction.timeline, hooks.title],
} as const;
