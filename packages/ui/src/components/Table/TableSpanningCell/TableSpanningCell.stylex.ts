import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';

export const styles = stylex.create({
  cards: {
    display: { default: 'table-cell', [tableCards.narrow]: 'block' },
    overflowWrap: 'anywhere',
  },
});
