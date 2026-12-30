import { expect, it } from 'vite-plus/test';

import { toOrderedSort } from './to-ordered-sort.util.ts';

const SORT = [
  { column: 'status', direction: 'asc' },
  { column: 'id', direction: 'desc' },
] as const;

it('adds the order of a column that has one, and leaves the others as they are', () => {
  expect(
    toOrderedSort({
      primaryKey: 'id',
      sort: SORT,
      sortOrders: { status: { codes: ['a'] } },
    }),
  ).toStrictEqual([
    { column: 'status', direction: 'asc', order: { codes: ['a'] } },
    { column: 'id', direction: 'desc' },
  ]);
  expect(toOrderedSort({ primaryKey: 'id', sort: SORT })).toStrictEqual(SORT);
});

it('takes no order from the prototype for a column named by a request', () => {
  const sort = [{ column: 'constructor', direction: 'asc' }] as const;

  expect(
    toOrderedSort({ primaryKey: 'id', sort, sortOrders: {} }),
  ).toStrictEqual(sort);
});

it('places the empty values of every column but the primary key, which has none', () => {
  expect(
    toOrderedSort({
      emptyValues: { others: 'last' },
      primaryKey: 'id',
      sort: SORT,
      sortOrders: { status: { codes: ['a'] } },
    }),
  ).toStrictEqual([
    {
      column: 'status',
      direction: 'asc',
      nulls: 'last',
      order: { codes: ['a'] },
    },
    { column: 'id', direction: 'desc' },
  ]);
});
