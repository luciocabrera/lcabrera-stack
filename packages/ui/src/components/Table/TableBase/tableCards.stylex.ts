/**
 * The container a card layout is measured against and the width it starts under.
 * The name keeps the condition from matching a size container around the table.
 */

import * as stylex from '@stylexjs/stylex';

export const tableCards = stylex.defineConsts({
  containerName: 'table-cards',
  narrow: '@container table-cards (width < 40rem)',
});
