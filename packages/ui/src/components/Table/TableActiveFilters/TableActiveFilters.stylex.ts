import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

import { activeFiltersLine } from './activeFiltersLine.stylex';

export const styles = stylex.create({
  action: {
    flexShrink: 0,
    minHeight: { default: null, [touchText.coarsePointer]: '2.75rem' },
    width: 'auto',
  },
  chips: {
    gap: '8px',
    alignItems: 'center',
    display: 'flex',
    position: 'relative',
    minWidth: 0,
  },
  inset: (paddingInline: string) => ({ paddingInline }),
  line: {
    gap: '8px',
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: colors.surfacePrimary,
    boxSizing: 'border-box',
    color: colors.textPrimary,
    containerName: activeFiltersLine.containerName,
    containerType: 'inline-size',
    display: 'flex',
    flexShrink: 0,
    fontSize: typography.fontSizeSm,
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    height: { default: '3rem', '@media (pointer: coarse)': '3.5rem' },
  },
  roomForChips: {
    display: { [activeFiltersLine.narrow]: 'none', default: null },
  },
  sortBox: {
    display: { default: 'inline-flex', [tableCards.narrow]: 'none' },
    flexShrink: 0,
  },
});
