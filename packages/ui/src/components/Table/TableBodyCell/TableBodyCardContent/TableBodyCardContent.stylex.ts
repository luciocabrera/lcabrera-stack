import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  label: {
    color: colors.textSecondary,
    display: { default: 'none', [tableCards.narrow]: 'block' },
    textAlign: 'start',
  },
  value: {
    display: { default: 'contents', [tableCards.narrow]: 'block' },
    textAlign: { default: 'inherit', [tableCards.narrow]: 'start' },
  },
});
