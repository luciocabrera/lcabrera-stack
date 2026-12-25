/**
 * The style recipe for a header band that stays at the top of a document-scrolled page
 * and compacts over the first stretch of the document's scroll, with no script.
 * `stickyHeaderVars` lets an application move the fold and the root padding to its own breakpoint,
 * `stickyHeaderBandVars` lets it resize and recolour the band, and `stickyHeaderConditions`
 * names the two conditions the recipe's animations run under.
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

const PHONE = '@media (max-width: 767px)';

export const stickyHeaderConditions = stylex.defineConsts({
  motionAllowed: '@media (prefers-reduced-motion: no-preference)',
  scrollDriven:
    '@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))',
});

const COMPACTION_DISTANCE = '120px';

export const stickyHeaderBandVars = stylex.defineVars({
  background: 'initial',
  compactBackground: 'initial',
  compactRowHeight: 'initial',
  compactShadow: 'initial',
  compactTitleFontSize: 'initial',
  rowHeight: 'initial',
  titleFontSize: 'initial',
});

const FULL_ROW = `${stickyHeaderBandVars.rowHeight.slice(0, -1)}, ${spacing.xxxl})`;
const COMPACT_ROW = `${stickyHeaderBandVars.compactRowHeight.slice(0, -1)}, ${spacing.xxl})`;
const SECONDARY_ROW = spacing.xxl;
const COMPACT_CONTROL = `calc(${spacing.xl} + ${spacing.xs})`;
const ANCHOR_GAP = spacing.md;

const BACKGROUND = `${stickyHeaderBandVars.background.slice(0, -1)}, ${colors.backgroundPrimary})`;
const COMPACT_BACKGROUND = `${stickyHeaderBandVars.compactBackground.slice(0, -1)}, color-mix(in srgb, ${colors.backgroundPrimary} 86%, transparent))`;
const COMPACT_SHADOW = `${stickyHeaderBandVars.compactShadow.slice(0, -1)}, 0 1px 0 ${colors.borderSecondary}, 0 12px 24px -20px ${colors.overlay})`;

const TITLE = `${stickyHeaderBandVars.titleFontSize.slice(0, -1)}, ${typography.fontSize2xl})`;
const PHONE_TITLE = `${stickyHeaderBandVars.titleFontSize.slice(0, -1)}, ${typography.fontSizeXl})`;
const COMPACT_TITLE = `${stickyHeaderBandVars.compactTitleFontSize.slice(0, -1)}, ${typography.fontSizeLg})`;

const bandColours = stylex.keyframes({
  from: { backgroundColor: BACKGROUND, boxShadow: 'none' },
  to: { backgroundColor: COMPACT_BACKGROUND, boxShadow: COMPACT_SHADOW },
});

const rowCompact = stylex.keyframes({
  to: { minHeight: COMPACT_ROW },
});

const titleCompact = stylex.keyframes({
  to: { fontSize: COMPACT_TITLE },
});

const controlCompact = stylex.keyframes({
  to: { height: COMPACT_CONTROL, minHeight: COMPACT_CONTROL },
});

const secondaryRowFold = stylex.keyframes({
  '50%': { visibility: 'hidden' },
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
    animationDuration: {
      [stickyHeaderConditions.scrollDriven]: 'auto',
      default: null,
    },
    animationFillMode: {
      [stickyHeaderConditions.scrollDriven]: 'both',
      default: null,
    },
    animationTimeline: 'scroll(root)',
    animationTimingFunction: 'linear',
  },
});

export const stickyHeaderVars = stylex.defineVars({
  fold: { default: 'none', [PHONE]: secondaryRowFold },
  foldAnimation: secondaryRowFold,
  rootPadding: `calc(${FULL_ROW} + ${ANCHOR_GAP})`,
  rootPaddingWithSecondaryRow: `calc(${FULL_ROW} + ${SECONDARY_ROW} + ${ANCHOR_GAP})`,
  secondaryRowHeight: SECONDARY_ROW,
});

const BAND_SCROLL_MARGIN = `calc(-1 * max(${stickyHeaderVars.rootPadding}, ${stickyHeaderVars.rootPaddingWithSecondaryRow}))`;

const hooks = stylex.create({
  band: {
    animationName: {
      [stickyHeaderConditions.scrollDriven]: bandColours,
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
  bandFocusable: {
    scrollMarginBlockStart: BAND_SCROLL_MARGIN,
  },
  control: {
    animationName: {
      [stickyHeaderConditions.scrollDriven]: {
        [stickyHeaderConditions.motionAllowed]: controlCompact,
        default: 'none',
      },
      default: 'none',
    },
    scrollMarginBlockStart: BAND_SCROLL_MARGIN,
  },
  foldOnCompact: {
    overflow: 'clip',
    animationName: {
      [stickyHeaderConditions.scrollDriven]: {
        [stickyHeaderConditions.motionAllowed]: stickyHeaderVars.fold,
        default: 'none',
      },
      default: 'none',
    },
    boxSizing: 'border-box',
    height: stickyHeaderVars.secondaryRowHeight,
  },
  root: {
    scrollPaddingBlockStart: stickyHeaderVars.rootPadding,
  },
  rootWithSecondaryRow: {
    scrollPaddingBlockStart: stickyHeaderVars.rootPaddingWithSecondaryRow,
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
      [stickyHeaderConditions.scrollDriven]: {
        [stickyHeaderConditions.motionAllowed]: rowCompact,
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
      [stickyHeaderConditions.scrollDriven]: {
        [stickyHeaderConditions.motionAllowed]: titleCompact,
        default: 'none',
      },
      default: 'none',
    },
    fontSize: {
      [PHONE]: PHONE_TITLE,
      default: TITLE,
    },
    lineHeight: typography.lineHeightTight,
    scrollMarginBlockStart: BAND_SCROLL_MARGIN,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
});

export const stickyHeaderStyles = {
  band: [compaction.timeline, hooks.band],
  bandFocusable: hooks.bandFocusable,
  container: hooks.container,
  control: [compaction.timeline, hooks.control],
  foldOnCompact: [compaction.timeline, hooks.foldOnCompact],
  root: hooks.root,
  rootWithSecondaryRow: hooks.rootWithSecondaryRow,
  row: [compaction.timeline, hooks.row],
  skipLink: hooks.skipLink,
  timeline: compaction.timeline,
  title: [compaction.timeline, hooks.title],
} as const;
