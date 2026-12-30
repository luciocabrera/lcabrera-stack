import { expect, it } from 'vite-plus/test';

import { toSortText } from './to-sort-text.util.ts';

it.each([
  { direction: 'asc', expected: '"a" ASC', nulls: 'last' },
  { direction: 'asc', expected: '"a" ASC NULLS FIRST', nulls: 'first' },
  { direction: 'desc', expected: '"a" DESC', nulls: 'first' },
  { direction: 'desc', expected: '"a" DESC NULLS LAST', nulls: 'last' },
] as const)(
  'says where NULL stands only where Postgres would do otherwise: $expected',
  ({ direction, expected, nulls }) => {
    expect(toSortText({ columnSql: '"a"', direction, nulls })).toBe(expected);
  },
);
