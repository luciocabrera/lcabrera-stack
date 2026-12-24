/**
 * The style recipe for a header band that stays at the top of a document-scrolled page
 * and compacts over the first stretch of the document's scroll, with no script.
 * `root`'s `::before` is a box pinned to the top of the document whose view timeline
 * runs from scroll 0 to the compaction distance; every animated hook reads that timeline.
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

const COMPACTION_TIMELINE = '--sticky-header-compaction';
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

const compactionTimeline = {
  animationDuration: 'auto',
  animationFillMode: 'both',
  animationTimeline: COMPACTION_TIMELINE,
  animationTimingFunction: 'linear',
} as const;

const compactionSource = {
  timelineScope: COMPACTION_TIMELINE,
  '::before': {
    content: '""',
    pointerEvents: 'none',
    position: 'absolute',
    viewTimelineInset: '0px 100%',
    viewTimelineName: COMPACTION_TIMELINE,
    visibility: 'hidden',
    height: COMPACTION_DISTANCE,
    left: 0,
    top: 0,
    width: '1px',
  },
} as const;

export const stickyHeaderStyles = stylex.create({
  band: {
    ...compactionTimeline,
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
    ...compactionTimeline,
    animationName: {
      [SCROLL_DRIVEN]: {
        [MOTION_ALLOWED]: controlCompact,
        default: 'none',
      },
      default: 'none',
    },
  },
  foldOnCompact: {
    ...compactionTimeline,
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
    ...compactionSource,
    scrollPaddingBlockStart: `calc(${FULL_ROW} + ${ANCHOR_GAP})`,
  },
  rootWithSecondaryRow: {
    ...compactionSource,
    scrollPaddingBlockStart: `calc(${FULL_ROW} + ${SECONDARY_ROW} + ${ANCHOR_GAP})`,
  },
  row: {
    ...compactionTimeline,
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
    ...compactionTimeline,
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
