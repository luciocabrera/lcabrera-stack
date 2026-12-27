import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import { tableLineVars } from '#ui/components/Table/TableBase/tableLines.stylex';
import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const tableRowStyles = stylex.create({
  base: {
    alignItems: 'center',
    backgroundColor: colors.surfacePrimary,
    display: 'flex',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    width: '100%',
  },
  cards: (rowHeight: number) => ({
    [tableLineVars.rowLineWidth]: {
      default: '1px',
      ':last-child': '0px',
      [tableCards.narrow]: '0px',
    },
    paddingBlock: { default: null, [tableCards.narrow]: spacing.sm },
    paddingInline: {
      default: null,
      [tableCards.narrow]: tableDensityVars.bodyPaddingInline,
    },
    alignItems: { default: null, [tableCards.narrow]: 'flex-start' },
    columnGap: { default: null, [tableCards.narrow]: spacing.sm },
    display: { default: 'table-row', [tableCards.narrow]: 'flex' },
    flexWrap: { default: null, [tableCards.narrow]: 'wrap' },
    rowGap: { default: null, [tableCards.narrow]: spacing.xxs },
    borderBottomWidth: {
      default: '1px',
      [tableCards.narrow]: { default: '1px', ':last-child': '0px' },
    },
    height: { default: rowHeight, [tableCards.narrow]: 'auto' },
  }),
  cardsStriped: {
    backgroundColor: {
      default: colors.surfacePrimary,
      ':nth-child(even)': colors.backgroundSecondary,
      [tableCards.narrow]: colors.surfacePrimary,
    },
  },
  height: (rowHeight: number) => ({
    height: rowHeight,
    maxHeight: rowHeight,
    minHeight: rowHeight,
  }),
  staticBodyLines: {
    [tableLineVars.rowLineWidth]: {
      default: '1px',
      ':last-child': '0px',
    },
    [tableLineVars.rowRuleWidth]: '0px',
  },
  staticHeaderLines: {
    [tableLineVars.rowLineWidth]: '1px',
  },
  staticLayout: (rowHeight: number) => ({
    alignItems: null,
    display: 'table-row',
    height: rowHeight,
    maxHeight: null,
    minHeight: null,
  }),
  header: {
    padding: 0,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surfaceSecondary,
  },
  striped: {
    backgroundColor: {
      default: colors.surfacePrimary,
      ':nth-child(even)': colors.backgroundSecondary,
    },
  },
});
