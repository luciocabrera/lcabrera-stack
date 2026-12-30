import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

const NARROW_LINE = '@container active-filters (width < 30rem)';

export const styles = stylex.create({
  action: {
    flexShrink: 0,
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
    containerName: 'active-filters',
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
    display: { [NARROW_LINE]: 'none', default: null },
  },
  sortBox: {
    display: { default: 'inline-flex', [tableCards.narrow]: 'none' },
    flexShrink: 0,
  },
});
