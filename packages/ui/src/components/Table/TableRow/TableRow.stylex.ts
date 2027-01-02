import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableFillerVars } from '#ui/components/Table/TableBase/tableFiller.stylex';
import { tableLineVars } from '#ui/components/Table/TableBase/tableLines.stylex';
import { borderRadius } from '#ui/design-system/tokens/base.stylex';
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
    display: { default: 'table-row', [tableCards.narrow]: 'flex' },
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
  staticFiller: {
    '::after': {
      padding: 0,
      content: '""',
      display: {
        default: tableFillerVars.display,
        [tableCards.narrow]: 'none',
      },
      borderBottomColor: colors.borderSecondary,
      borderBottomStyle: 'solid',
      borderBottomWidth: tableLineVars.rowLineWidth,
      borderTopColor: colors.borderPrimary,
      borderTopStyle: 'solid',
      borderTopWidth: tableLineVars.rowRuleWidth,
      width: '100%',
    },
  },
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
