import * as stylex from '@stylexjs/stylex';

import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';

import { statusBadgeVars } from '#ui/components/StatusBadge/statusBadgeVars.stylex';
import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import { tableLineVars } from '#ui/components/Table/TableBase/tableLines.stylex';
import {
  spacing,
  typography,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const tableBodyCellStyles = stylex.create({
  alignCenter: {
    justifyContent: 'center',
    textAlign: 'center',
  },
  alignRight: {
    justifyContent: 'flex-end',
    textAlign: 'right',
  },
  alignStart: {
    justifyContent: 'flex-start',
    textAlign: 'left',
  },
  fill: {
    flexGrow: 1,
    maxWidth: 'none',
  },
  staticLayout: (widths: TableStaticColumnWidths) => ({
    display: 'table-cell',
    flexShrink: null,
    verticalAlign: 'middle',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: tableLineVars.rowLineWidth,
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: tableLineVars.rowRuleWidth,
    height: null,
    maxHeight: null,
    maxWidth: widths.maxWidth ?? null,
    minWidth: widths.minWidth ?? null,
    width: widths.width ?? null,
  }),
  base: (minWidth?: number | string, width?: number | string) => ({
    [statusBadgeVars.neutralEdge]: 'currentColor',
    [statusBadgeVars.paddingBlock]: '2px',
    paddingInline: tableDensityVars.bodyPaddingInline,
    alignItems: 'center',
    boxSizing: 'border-box',
    color: colors.textPrimary,
    display: 'flex',
    flexShrink: 0,
    fontSize: tableDensityVars.bodyFontSize,
    fontWeight: typography.fontWeightNormal,
    position: 'relative',
    borderRightColor: colors.borderSecondary,
    borderRightStyle: 'solid',
    borderRightWidth: tableLineVars.columnLineWidth,
    height: '100%',
    maxHeight: '100%',
    maxWidth: width ?? minWidth ?? null,
    minWidth: minWidth ?? width ?? null,
    width: width ?? minWidth ?? null,
  }),
  pinnedLeft: (offset: number) => ({
    backgroundColor: colors.surfaceSecondary,
    position: 'sticky',
    zIndex: `calc(${zIndex.sticky} - 1)`,
    left: offset,
  }),
  pinnedRight: (offset: number) => ({
    backgroundColor: colors.surfaceSecondary,
    position: 'sticky',
    zIndex: `calc(${zIndex.sticky} - 1)`,
    right: offset,
  }),
  pinnedShadowLeft: {
    boxShadow: '4px 0 8px -2px rgba(0, 0, 0, 0.08)',
    borderRightColor: colors.borderPrimary,
    borderRightStyle: 'solid',
    borderRightWidth: tableLineVars.pinnedEdgeWidth,
  },
  pinnedShadowRight: {
    boxShadow: '-4px 0 8px -2px rgba(0, 0, 0, 0.08)',
    borderLeftColor: colors.borderPrimary,
    borderLeftStyle: 'solid',
    borderLeftWidth: tableLineVars.pinnedEdgeWidth,
  },
  booleanContent: {
    width: 'auto',
  },
  innerLine: {
    borderBottomWidth: 0,
  },
  topContent: {
    paddingBlock: { default: spacing.xxs, [tableCards.narrow]: 0 },
    verticalAlign: 'baseline',
  },
  topText: (rowHeight: number) => ({
    paddingBlock: {
      default: `max(0px, calc((${rowHeight}px - 1lh) / 2 - 1px))`,
      [tableCards.narrow]: 0,
    },
    verticalAlign: 'baseline',
  }),
  signRoom: (start: number, end: number) => ({
    paddingInlineEnd: `calc(${tableDensityVars.bodyPaddingInline} + ${end}px)`,
    paddingInlineStart: `calc(${tableDensityVars.bodyPaddingInline} + ${start}px)`,
  }),
  tabularFigures: {
    fontVariantNumeric: 'tabular-nums',
  },
  textContent: {
    overflow: 'hidden',
    display: 'block',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    width: '100%',
  },
  textContentCards: {
    overflow: { default: 'hidden', [tableCards.narrow]: 'visible' },
    whiteSpace: { default: 'nowrap', [tableCards.narrow]: 'normal' },
  },
});
