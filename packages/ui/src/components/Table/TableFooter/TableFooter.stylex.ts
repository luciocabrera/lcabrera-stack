import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  cell: {
    paddingBlock: spacing.xs,
    paddingInline: tableDensityVars.bodyPaddingInline,
    color: colors.textSecondary,
    fontSize: tableDensityVars.bodyFontSize,
    textAlign: 'left',
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
  },
  footer: {
    backgroundColor: colors.surfaceSecondary,
    display: 'table-footer-group',
  },
  footerCards: {
    display: { default: 'table-footer-group', [tableCards.narrow]: 'block' },
  },
  row: {
    display: 'table-row',
  },
  rowCards: {
    display: { default: 'table-row', [tableCards.narrow]: 'block' },
  },
});
