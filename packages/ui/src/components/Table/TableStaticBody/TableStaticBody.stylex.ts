import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';

export const styles = stylex.create({
  body: {
    display: 'table-row-group',
  },
  cards: {
    display: { default: 'table-row-group', [tableCards.narrow]: 'block' },
  },
});
