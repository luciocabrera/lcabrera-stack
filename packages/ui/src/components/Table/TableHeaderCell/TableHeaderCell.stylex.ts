import * as stylex from '@stylexjs/stylex';

import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';

import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import { tableLineVars } from '#ui/components/Table/TableBase/tableLines.stylex';
import {
  spacing,
  typography,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

import { tableCornerVars } from './tableCorner.stylex';

export const tableHeaderCellStyles = stylex.create({
  base: (minWidth?: number | string, width?: number | string) => ({
    paddingInline: tableDensityVars.headerPaddingInline,
    alignItems: 'center',
    boxSizing: 'border-box',
    color: colors.textSecondary,
    display: 'flex',
    flexShrink: 0,
    fontSize: tableDensityVars.headerFontSize,
    fontWeight: typography.fontWeightSemibold,
    justifyContent: 'flex-start',
    position: 'sticky',
    zIndex: zIndex.sticky,
    borderRightColor: colors.borderSecondary,
    borderRightStyle: 'solid',
    borderRightWidth: tableLineVars.columnLineWidth,
    height: '100%',
    maxHeight: '100%',
    maxWidth: width ?? minWidth ?? null,
    minWidth: minWidth ?? width ?? null,
    top: 0,
    width: width ?? minWidth ?? null,
  }),
  alignCenter: {
    justifyContent: 'center',
    textAlign: 'center',
  },
  alignEnd: {
    justifyContent: 'flex-end',
    textAlign: 'right',
  },
  alignStart: {
    justifyContent: 'flex-start',
    textAlign: 'left',
  },
  contentAlignCenter: {
    textAlign: 'center',
  },
  contentAlignEnd: {
    textAlign: 'right',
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
    height: null,
    maxHeight: null,
    maxWidth: widths.maxWidth ?? null,
    minWidth: widths.minWidth ?? null,
    width: widths.width ?? null,
  }),
  pinnedLeft: (offset: number) => ({
    backgroundColor: colors.surfaceSecondary,
    zIndex: `calc(${zIndex.sticky} + 2)`,
    left: offset,
  }),
  pinnedRight: (inset: string) => ({
    backgroundColor: colors.surfaceSecondary,
    zIndex: `calc(${zIndex.sticky} + 2)`,
    right: inset,
  }),
  pinnedShadowLeft: {
    boxShadow: '4px 0 8px -2px rgba(0, 0, 0, 0.12)',
    borderRightColor: colors.borderPrimary,
    borderRightWidth: tableLineVars.pinnedEdgeWidth,
  },
  pinnedShadowRight: {
    boxShadow: '-4px 0 8px -2px rgba(0, 0, 0, 0.12)',
    borderLeftColor: colors.borderPrimary,
    borderLeftStyle: 'solid',
    borderLeftWidth: tableLineVars.pinnedEdgeWidth,
  },
  fillRow: {
    alignSelf: 'stretch',
  },
  staticFill: {
    height: 1,
  },
  staticFillRow: {
    height: '100%',
    minHeight: spacing.lg,
  },
  staticLabel: {
    contain: 'inline-size',
  },
  cornerFree: (heldWidth: number) => ({
    [tableCornerVars.free]: `clamp(0px, calc(100cqi - ${heldWidth}px), 2.75rem)`,
  }),
  cornerRoom: {
    paddingInlineEnd: '2.75rem',
  },
  cornerHandleRoom: {
    paddingInlineEnd: `max(${tableDensityVars.headerPaddingInline}, calc(3.25rem - ${tableCornerVars.free}))`,
  },
  row: {
    flex: '1',
    alignItems: 'center',
    display: 'flex',
    minWidth: 0,
  },
  content: {
    flex: '1',
    overflow: 'hidden',
    display: 'block',
    textAlign: 'left',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
});
