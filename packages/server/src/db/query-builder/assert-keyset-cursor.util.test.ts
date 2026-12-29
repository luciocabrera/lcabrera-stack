import { describe, expect, it } from 'vite-plus/test';

import { QueryRefusedError } from '../../errors/query-refused.error.ts';
import { assertKeysetCursor } from './assert-keyset-cursor.util.ts';

const NULL_ORDER_ID_CURSOR = JSON.parse(
  '["2026-01-04", null]',
) as readonly unknown[];

describe('assertKeysetCursor', () => {
  it('accepts a cursor whose tuple matches a sort ending on the unique column', () => {
    expect(() =>
      assertKeysetCursor({
        cursor: { uniqueColumn: 'order_id', values: ['2026-01-04', 4821] },
        sort: [
          { column: 'order_date', direction: 'desc' },
          { column: 'order_id', direction: 'asc' },
        ],
      }),
    ).not.toThrow();
  });

  it('rejects a cursor with no sort to describe it', () => {
    expect(() =>
      assertKeysetCursor({
        cursor: { uniqueColumn: 'order_id', values: [1] },
      }),
    ).toThrow(/requires a sort/);
  });

  it('rejects a cursor with fewer values than the sort has columns', () => {
    expect(() =>
      assertKeysetCursor({
        cursor: { uniqueColumn: 'order_id', values: [4821] },
        sort: [
          { column: 'order_date', direction: 'desc' },
          { column: 'order_id', direction: 'asc' },
        ],
      }),
    ).toThrow(/one to one/);
  });

  it('rejects a sort that does not end on the unique column', () => {
    expect(() =>
      assertKeysetCursor({
        cursor: { uniqueColumn: 'order_id', values: [4821, '2026-01-04'] },
        sort: [
          { column: 'order_id', direction: 'asc' },
          { column: 'order_date', direction: 'desc' },
        ],
      }),
    ).toThrow(/end on the unique column "order_id"/);
  });

  it('rejects a null value for the unique column — a nullable column is no total order', () => {
    expect(() =>
      assertKeysetCursor({
        cursor: { uniqueColumn: 'order_id', values: NULL_ORDER_ID_CURSOR },
        sort: [
          { column: 'order_date', direction: 'desc' },
          { column: 'order_id', direction: 'asc' },
        ],
      }),
    ).toThrow(/no value for its unique column/);
  });

  it.each([
    {
      args: { cursor: { uniqueColumn: 'order_id', values: [1] } },
      reason: 'keyset-sort-missing',
    },
    {
      args: {
        cursor: { uniqueColumn: 'order_id', values: [4821] },
        sort: [
          { column: 'order_date', direction: 'desc' },
          { column: 'order_id', direction: 'asc' },
        ],
      },
      reason: 'keyset-cursor-mismatch',
    },
    {
      args: {
        cursor: { uniqueColumn: 'order_id', values: [4821, '2026-01-04'] },
        sort: [
          { column: 'order_id', direction: 'asc' },
          { column: 'order_date', direction: 'desc' },
        ],
      },
      reason: 'keyset-sort-not-unique',
    },
    {
      args: {
        cursor: { uniqueColumn: 'order_id', values: NULL_ORDER_ID_CURSOR },
        sort: [
          { column: 'order_date', direction: 'desc' },
          { column: 'order_id', direction: 'asc' },
        ],
      },
      reason: 'keyset-unique-value-missing',
    },
  ] as const)(
    'refuses with a QueryRefusedError whose reason is $reason',
    ({ args, reason }) => {
      const refuse = () => assertKeysetCursor(args);

      expect(refuse).toThrow(QueryRefusedError);
      expect(refuse).toThrow(expect.objectContaining({ reason }));
    },
  );

  it('refuses an order on the unique column, whose values could then tie', () => {
    expect(() => {
      assertKeysetCursor({
        cursor: { uniqueColumn: 'code', values: ['b'] },
        sort: [{ column: 'code', direction: 'asc', order: { codes: ['a'] } }],
      });
    }).toThrow(/The unique column "code" cannot take an `order`/);
  });
});
