import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  column: {
    flex: '1',
    minWidth: 0,
  },
  direction: {
    containerType: 'normal',
    flexShrink: 0,
    height: '2.25rem',
    width: 'auto',
  },
  sort: {
    gap: spacing.xs,
    paddingBlock: spacing.sm,
    paddingInline: tableDensityVars.bodyPaddingInline,
    alignItems: 'flex-end',
    backgroundColor: colors.surfacePrimary,
    display: { default: 'none', [tableCards.narrow]: 'flex' },
    fontSize: '1rem',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
  },
});
