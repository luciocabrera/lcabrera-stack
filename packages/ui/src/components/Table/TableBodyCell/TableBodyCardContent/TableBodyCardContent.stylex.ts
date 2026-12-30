import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  label: {
    color: colors.textSecondary,
    display: { default: 'none', [tableCards.narrow]: 'block' },
    flexShrink: 0,
    textAlign: 'start',
    width: 'min(7.5em, 35%)',
  },
  value: {
    display: { default: 'contents', [tableCards.narrow]: 'block' },
    flexBasis: 0,
    flexGrow: 1,
    justifyContent: { default: 'inherit', [tableCards.narrow]: 'normal' },
    textAlign: { default: 'inherit', [tableCards.narrow]: 'start' },
  },
});
