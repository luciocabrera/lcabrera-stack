import { expect, it } from 'vite-plus/test';

import { resolveMaxWidthWithRoom } from './resolveMaxWidthWithRoom.util';

const BAND = { maxWidth: 600, minWidth: 200 };

it.each([
  { maxWidth: 600, minWidth: 60 },
  { maxWidth: 600, minWidth: 200 },
  { maxWidth: 650, minWidth: 250 },
  { maxWidth: 1040, minWidth: 640 },
])('is $maxWidth for a column of at least $minWidth', (column) => {
  expect(
    resolveMaxWidthWithRoom({ band: BAND, minWidth: column.minWidth }),
  ).toBe(column.maxWidth);
});
