import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import { tableLineVars } from '#ui/components/Table/TableBase/tableLines.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  cardLine: {
    display: { default: 'table-row', [tableCards.narrow]: 'contents' },
  },
  cardRule: (order: number) => ({
    '::before': {
      marginBlock: spacing.xxs,
      content: tableLineVars.cardRuleContent,
      flexBasis: '100%',
      order,
      borderTopColor: colors.borderSecondary,
      borderTopStyle: 'solid',
      borderTopWidth: '1px',
    },
  }),
  cards: {
    [tableLineVars.cardRuleContent]: {
      default: 'none',
      [tableCards.narrow]: '""',
    },
    [tableLineVars.rowLineWidth]: {
      default: '1px',
      ':last-of-type': '0px',
      [tableCards.narrow]: '0px',
    },
    paddingBlock: { default: null, [tableCards.narrow]: spacing.sm },
    paddingInline: {
      default: null,
      [tableCards.narrow]: tableDensityVars.bodyPaddingInline,
    },
    alignItems: { default: null, [tableCards.narrow]: 'flex-start' },
    columnGap: { default: null, [tableCards.narrow]: spacing.sm },
    display: { default: 'table-row-group', [tableCards.narrow]: 'flex' },
    flexWrap: { default: null, [tableCards.narrow]: 'wrap' },
    rowGap: { default: null, [tableCards.narrow]: spacing.xxs },
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: {
      default: 0,
      [tableCards.narrow]: { default: '1px', ':last-of-type': '0px' },
    },
  },
  cardsStriped: {
    backgroundColor: {
      default: colors.surfacePrimary,
      ':nth-of-type(even)': colors.backgroundSecondary,
      [tableCards.narrow]: colors.surfacePrimary,
    },
  },
  line: {
    [tableLineVars.rowLineWidth]: null,
    backgroundColor: 'transparent',
  },
  row: {
    [tableLineVars.rowLineWidth]: {
      default: '1px',
      ':last-of-type': '0px',
    },
    backgroundColor: colors.surfacePrimary,
    display: 'table-row-group',
  },
  striped: {
    backgroundColor: {
      default: colors.surfacePrimary,
      ':nth-of-type(even)': colors.backgroundSecondary,
    },
  },
});
