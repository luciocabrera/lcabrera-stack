import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import {
  borderRadius,
  spacing,
  typography,
} from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  cell: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    minWidth: 0,
    width: '100%',
  },
  cellCards: {
    justifyContent: { default: 'center', [tableCards.narrow]: 'flex-start' },
  },
  pill: {
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    paddingBlock: '2px',
    paddingInline: spacing.xs,
    fontSize: tableDensityVars.bodyFontSize,
    fontWeight: typography.fontWeightSemibold,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '100%',
  },
  pillCards: {
    whiteSpace: { default: 'nowrap', [tableCards.narrow]: 'normal' },
  },
  tone: (background: string, text: string) => ({
    backgroundColor: background,
    color: text,
  }),
});
