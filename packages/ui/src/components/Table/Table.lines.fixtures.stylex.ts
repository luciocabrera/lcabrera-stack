import * as stylex from '@stylexjs/stylex';

import { colors } from '#ui/design-system/tokens/colors.stylex';

import { tableLineVars } from './TableBase/tableLines.stylex';

export const referenceStyles = stylex.create({
  columnLine: { borderRightWidth: tableLineVars.columnLineWidth },
  pinnedLeftEdge: { borderRightWidth: tableLineVars.pinnedEdgeWidth },
  rowLine: {
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: tableLineVars.rowLineWidth,
  },
  rowRule: {
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: tableLineVars.rowRuleWidth,
  },
  setsBodyRowLine: {
    [tableLineVars.rowLineWidth]: { default: '1px', ':last-child': '0px' },
  },
  setsHeaderRowLine: { [tableLineVars.rowLineWidth]: '1px' },
  setsNoRowRule: { [tableLineVars.rowRuleWidth]: '0px' },
  setsRowRule: { [tableLineVars.rowRuleWidth]: '2px' },
  stripe: {
    backgroundColor: {
      default: colors.surfacePrimary,
      ':nth-child(even)': colors.backgroundSecondary,
    },
  },
});
