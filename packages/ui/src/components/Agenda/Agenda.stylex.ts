import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  shadows,
  spacing,
  typography,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

import { agendaVars } from './Agenda.vars.stylex';

const CLOSED = `${agendaVars.closedBackground.slice(0, -1)}, ${colors.backgroundTertiary})`;
const COLUMN_MIN = `${agendaVars.columnMinWidth.slice(0, -1)}, 7rem)`;
const EVENT_RADIUS = `${agendaVars.eventRadius.slice(0, -1)}, ${borderRadius.sm})`;
const HEADER = `${agendaVars.headerBackground.slice(0, -1)}, ${colors.backgroundSecondary})`;
const HEADER_ROW = spacing.xl;
const HOUR_LINE = `${agendaVars.hourLineColor.slice(0, -1)}, ${colors.borderSecondary})`;
const LINE = `${agendaVars.lineColor.slice(0, -1)}, color-mix(in srgb, ${colors.borderSecondary} 50%, transparent))`;
const OPEN = `${agendaVars.openBackground.slice(0, -1)}, ${colors.backgroundPrimary})`;
const SLOT = `${agendaVars.slotHeight.slice(0, -1)}, ${spacing.lg})`;
const TIME_COLUMN = `${agendaVars.timeColumnWidth.slice(0, -1)}, 4.5rem)`;
const TIME_OFF = `${agendaVars.timeOffBackground.slice(0, -1)}, ${colors.backgroundSecondary})`;
const TODAY = `${agendaVars.todayBackground.slice(0, -1)}, color-mix(in srgb, ${colors.brandPrimaryBackground} 40%, transparent))`;
const HATCH = `repeating-linear-gradient(135deg, transparent 0 6px, ${colors.borderSecondary} 6px 7px)`;
const FOCUS = `2px solid ${colors.borderFocus}`;

const DETAILS_BEFORE = stylex.positionTry({
  insetBlockEnd: 'auto',
  insetBlockStart: 'anchor(start)',
  insetInlineEnd: 'anchor(start)',
  insetInlineStart: 'auto',
});

const DETAILS_BELOW = stylex.positionTry({
  insetBlockEnd: 'auto',
  insetBlockStart: 'anchor(end)',
  insetInlineEnd: 'auto',
  insetInlineStart: 'anchor(start)',
});

const DETAILS_ABOVE = stylex.positionTry({
  insetBlockEnd: 'anchor(start)',
  insetBlockStart: 'auto',
  insetInlineEnd: 'auto',
  insetInlineStart: 'anchor(start)',
});

export const agendaStyles = stylex.create({
  block: {
    padding: '1px',
    boxSizing: 'border-box',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    position: 'absolute',
    zIndex: 1,
  },
  blockPlace: (offset: number, span: number, lane: number, lanes: number) => ({
    blockSize: `calc(${span} * ${SLOT})`,
    inlineSize: `calc(100% / ${lanes})`,
    insetBlockStart: `calc(${offset} * ${SLOT})`,
    insetInlineStart: `calc(${lane} * 100% / ${lanes})`,
  }),
  blockLine: {
    gap: spacing.xxs,
    alignItems: 'center',
    display: 'flex',
    maxInlineSize: '100%',
    minInlineSize: 0,
  },
  blockText: {
    overflow: 'hidden',
    maxInlineSize: '100%',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  cell: {
    padding: 0,
    backgroundColor: OPEN,
    blockSize: SLOT,
    borderBlockStartColor: LINE,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: '1px',
    borderInlineStartColor: LINE,
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: '1px',
    position: 'relative',
  },
  cellClosed: {
    backgroundColor: CLOSED,
    backgroundImage: HATCH,
  },
  cellDayStart: {
    borderInlineStartColor: HOUR_LINE,
  },
  cellHour: {
    borderBlockStartColor: HOUR_LINE,
  },
  cellToday: {
    backgroundColor: TODAY,
  },
  columnHeader: {
    overflow: 'hidden',
    paddingInline: spacing.xs,
    backgroundColor: HEADER,
    blockSize: HEADER_ROW,
    borderInlineStartColor: LINE,
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: '1px',
    fontSize: typography.fontSizeSm,
    fontWeight: typography.fontWeightSemibold,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  columnHeaderDayStart: {
    borderInlineStartColor: HOUR_LINE,
  },
  columnHeaderToday: {
    color: colors.brandPrimaryCardText,
  },
  corner: {
    backgroundColor: HEADER,
    insetInlineStart: 0,
    position: 'sticky',
    zIndex: 2,
  },
  details: {
    // eslint-disable-next-line @stylexjs/valid-styles -- false positive, case FP-0013: position-anchor is valid CSS that StyleX compiles, and anchor() finds no anchor without it; the plugin's allowlist lacks it
    positionAnchor: 'auto',
    positionTryFallbacks: `${DETAILS_BEFORE}, ${DETAILS_BELOW}, ${DETAILS_ABOVE}`,
    margin: spacing.xxs,
    borderColor: colors.borderPrimary,
    borderRadius: borderRadius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    overflow: 'auto',
    paddingBlock: spacing.sm,
    paddingInline: spacing.md,
    backgroundColor: colors.surfaceElevated,
    boxShadow: shadows.md,
    color: colors.textPrimary,
    fontSize: typography.fontSizeSm,
    insetBlockEnd: 'auto',
    insetBlockStart: 'anchor(start)',
    insetInlineEnd: 'auto',
    insetInlineStart: 'anchor(end)',
    maxBlockSize: `calc(100dvh - ${spacing.md})`,
    maxInlineSize: `min(20rem, calc(100vw - ${spacing.md}))`,
  },
  event: {
    borderRadius: EVENT_RADIUS,
    borderWidth: 0,
    outline: {
      default: 'none',
      ':focus-visible': FOCUS,
    },
    overflow: 'hidden',
    paddingBlock: 0,
    paddingInline: spacing.xxs,
    alignItems: 'flex-start',
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: '3px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    fontFamily: 'inherit',
    fontSize: typography.fontSizeXs,
    lineHeight: typography.lineHeightTight,
    minInlineSize: 0,
    outlineOffset: '-2px',
    textAlign: 'start',
  },
  eventLabel: {
    fontWeight: typography.fontWeightSemibold,
  },
  head: {
    insetBlockStart: 0,
    position: 'sticky',
    zIndex: 3,
  },
  headerFrame: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
  headerText: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  mark: {
    borderRadius: borderRadius.sm,
    paddingInline: spacing.xxs,
    backgroundColor: 'color-mix(in srgb, currentColor 15%, transparent)',
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  markIcon: {
    alignItems: 'center',
    display: 'inline-flex',
    flexShrink: 0,
  },
  marker: (color: string) => ({
    borderRadius: borderRadius.full,
    backgroundColor: color,
    blockSize: spacing.xs,
    display: 'inline-block',
    inlineSize: spacing.xs,
    marginInlineEnd: spacing.xxs,
  }),
  root: {
    gap: spacing.sm,
    color: colors.textPrimary,
    display: 'flex',
    flexDirection: 'column',
    minBlockSize: 0,
  },
  rowHeader: {
    paddingBlock: 0,
    paddingInline: spacing.xs,
    backgroundColor: HEADER,
    color: colors.textSecondary,
    fontSize: typography.fontSizeXs,
    fontWeight: typography.fontWeightNormal,
    insetInlineStart: 0,
    lineHeight: 1,
    position: 'sticky',
    textAlign: 'end',
    verticalAlign: 'top',
    whiteSpace: 'nowrap',
    zIndex: 2,
  },
  scroller: {
    borderColor: HOUR_LINE,
    borderRadius: borderRadius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    overflow: 'auto',
    flexGrow: 1,
    minBlockSize: 0,
    scrollPaddingBlockStart: `calc(2 * ${HEADER_ROW})`,
    scrollPaddingInlineStart: TIME_COLUMN,
  },
  slot: {
    inset: 0,
    padding: 0,
    borderWidth: 0,
    outline: {
      default: 'none',
      ':focus-visible': FOCUS,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.hover,
    },
    cursor: 'pointer',
    display: 'block',
    outlineOffset: '-2px',
    position: 'absolute',
  },
  table: (columns: number) => ({
    borderCollapse: 'separate',
    borderSpacing: 0,
    inlineSize: '100%',
    minInlineSize: `calc(${TIME_COLUMN} + ${columns} * ${COLUMN_MIN})`,
    tableLayout: 'fixed',
  }),
  timeColumn: {
    inlineSize: TIME_COLUMN,
  },
  timeOff: {
    backgroundColor: TIME_OFF,
    backgroundImage: HATCH,
    borderInlineStartColor: colors.textTertiary,
    color: colors.textSecondary,
  },
  toolbar: {
    gap: spacing.xs,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
  },
  toolbarControl: {
    containerType: 'normal',
    width: 'fit-content',
  },
  toolbarTitle: {
    margin: 0,
    fontSize: typography.fontSizeMd,
    fontWeight: typography.fontWeightSemibold,
    marginInlineEnd: 'auto',
  },
});

export const agendaToneStyles = stylex.create({
  error: {
    backgroundColor: colors.errorBackground,
    borderInlineStartColor: colors.error,
    color: colors.errorCardText,
  },
  info: {
    backgroundColor: colors.infoBackground,
    borderInlineStartColor: colors.info,
    color: colors.infoCardText,
  },
  neutral: {
    backgroundColor: colors.backgroundTertiary,
    borderInlineStartColor: colors.textTertiary,
    color: colors.textPrimary,
  },
  success: {
    backgroundColor: colors.successBackground,
    borderInlineStartColor: colors.success,
    color: colors.successCardText,
  },
  warning: {
    backgroundColor: colors.warningBackground,
    borderInlineStartColor: colors.warning,
    color: colors.warningCardText,
  },
});
