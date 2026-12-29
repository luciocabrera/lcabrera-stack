import { describe, expect, it } from 'vite-plus/test';

import { assertSortOrders } from './assert-sort-orders.util.ts';

const BASE = { columns: ['id', 'name', 'status'], primaryKey: 'id' };

describe('assertSortOrders', () => {
  it('accepts a list of codes, a collation and a column left empty', () => {
    expect(() => {
      assertSortOrders({
        ...BASE,
        sortOrders: { name: { collation: 'C' }, status: { codes: ['a'] } },
      });
      assertSortOrders({ ...BASE, sortOrders: { name: undefined } });
    }).not.toThrow();
  });

  it.each([
    {
      expected: /the column "secret", which is not one of the allowed columns/,
      sortOrders: { secret: { codes: ['a'] } },
    },
    {
      expected: /the primary key "id", which has to keep its own order/,
      sortOrders: { id: { codes: ['a'] } },
    },
    {
      expected: /is not the name of a collation/,
      sortOrders: { name: { collation: 'C" DESC' } },
    },
  ])('refuses with $expected', ({ expected, sortOrders }) => {
    expect(() => {
      assertSortOrders({ ...BASE, sortOrders });
    }).toThrow(expected);
  });
});
