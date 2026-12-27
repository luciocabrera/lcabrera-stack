/**
 * The container a card layout is measured against and the width it starts under.
 * The name keeps the condition from matching a size container around the table.
 * An `em` in a container condition is the container's own font size, so the one condition serves every width: the container sets a font size of a sixteenth of the width it wants, and what it holds goes back to `1rem`.
 */

import * as stylex from '@stylexjs/stylex';

export const tableCards = stylex.defineConsts({
  containerName: 'table-cards',
  narrow: '@container table-cards (width < 16em)',
});
