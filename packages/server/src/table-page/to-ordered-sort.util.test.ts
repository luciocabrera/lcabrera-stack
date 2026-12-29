import { expect, it } from 'vite-plus/test';

import { toOrderedSort } from './to-ordered-sort.util.ts';

const SORT = [
  { column: 'status', direction: 'asc' },
  { column: 'id', direction: 'desc' },
] as const;

it('adds the order of a column that has one, and leaves the others as they are', () => {
  expect(
    toOrderedSort({ sort: SORT, sortOrders: { status: { codes: ['a'] } } }),
  ).toStrictEqual([
    { column: 'status', direction: 'asc', order: { codes: ['a'] } },
    { column: 'id', direction: 'desc' },
  ]);
  expect(toOrderedSort({ sort: SORT })).toStrictEqual(SORT);
});

it('takes no order from the prototype for a column named by a request', () => {
  const sort = [{ column: 'constructor', direction: 'asc' }] as const;

  expect(toOrderedSort({ sort, sortOrders: {} })).toStrictEqual(sort);
});
