/**
 * The container a card layout is measured against and the width it starts under.
 * The name keeps the condition from matching a size container around the table.
 * `boxName` is the box of the whole table, bars included. Under `phone` a table always shows cards, so there is no view to pick.
 * An `em` in a container condition is the container's own font size, so the one condition serves every width: the container sets a font size of a sixteenth of the width it wants, and what it holds goes back to `1rem`.
 */

import * as stylex from '@stylexjs/stylex';

export const tableCards = stylex.defineConsts({
  boxName: 'table-box',
  containerName: 'table-cards',
  narrow: '@container table-cards (width < 16em)',
  phone: '@container table-box (width < 30rem)',
});
