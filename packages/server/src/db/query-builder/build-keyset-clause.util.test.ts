import { describe, expect, it } from 'vite-plus/test';

import { buildKeysetClause } from './build-keyset-clause.util.ts';

const ORDER_DATE_DESC_THEN_ID = [
  { column: 'order_date', direction: 'desc' },
  { column: 'order_id', direction: 'asc' },
] as const;

const NULL_LEADING_CURSOR = JSON.parse('[null, 4821]') as readonly unknown[];

const place = (operand: string) =>
  `CASE WHEN ${operand}::text IS NULL THEN NULL ELSE COALESCE(array_position($4::text[], ${operand}::text), cardinality($4::text[]) + 1) END`;

describe('buildKeysetClause', () => {
  it('emits nothing when there is no cursor', () => {
    expect(
      buildKeysetClause({ sort: ORDER_DATE_DESC_THEN_ID, startParamIndex: 3 }),
    ).toEqual({ nextParamIndex: 3, text: '', values: [] });
  });

  it('emits one OR-branch per sort position, binding each cursor value once', () => {
    expect(
      buildKeysetClause({
        cursor: { uniqueColumn: 'order_id', values: ['2026-01-04', 4821] },
        sort: ORDER_DATE_DESC_THEN_ID,
      }),
    ).toEqual({
      nextParamIndex: 3,
      text:
        '(("order_date" < $1) OR ' +
        '("order_date" IS NOT DISTINCT FROM $1 AND ("order_id" > $2 OR "order_id" IS NULL)))',
      values: ['2026-01-04', 4821],
    });
  });

  it('numbers placeholders from startParamIndex so it can follow a filter clause', () => {
    const result = buildKeysetClause({
      cursor: { uniqueColumn: 'order_id', values: [4821] },
      sort: [{ column: 'order_id', direction: 'asc' }],
      startParamIndex: 4,
    });

    expect(result).toEqual({
      nextParamIndex: 5,
      text: '((("order_id" > $4 OR "order_id" IS NULL)))',
      values: [4821],
    });
  });

  it('drops the unsatisfiable branch of a null value sorted ascending', () => {
    const result = buildKeysetClause({
      cursor: { uniqueColumn: 'order_id', values: NULL_LEADING_CURSOR },
      sort: [
        { column: 'delivery_date', direction: 'asc' },
        { column: 'order_id', direction: 'asc' },
      ],
    });

    expect(result.text).toBe(
      '(("delivery_date" IS NOT DISTINCT FROM $1 AND ("order_id" > $2 OR "order_id" IS NULL)))',
    );
    expect(result.values).toBe(NULL_LEADING_CURSOR);
  });

  it('resumes from a null value sorted descending into every non-null row', () => {
    const result = buildKeysetClause({
      cursor: { uniqueColumn: 'order_id', values: NULL_LEADING_CURSOR },
      sort: [
        { column: 'delivery_date', direction: 'desc' },
        { column: 'order_id', direction: 'asc' },
      ],
    });

    expect(result.text).toBe(
      '(("delivery_date" IS NOT NULL) OR ' +
        '("delivery_date" IS NOT DISTINCT FROM $1 AND ("order_id" > $2 OR "order_id" IS NULL)))',
    );
  });

  it('goes on to the empty rows of a descending sort that has them last', () => {
    const result = buildKeysetClause({
      cursor: { uniqueColumn: 'order_id', values: ['2026-01-04', 4821] },
      sort: [
        { column: 'delivery_date', direction: 'desc', nulls: 'last' },
        { column: 'order_id', direction: 'desc' },
      ],
    });

    expect(result.text).toBe(
      '((("delivery_date" < $1 OR "delivery_date" IS NULL)) OR ' +
        '("delivery_date" IS NOT DISTINCT FROM $1 AND "order_id" < $2))',
    );
  });

  it('binds exactly one value per placeholder it emits', () => {
    const result = buildKeysetClause({
      cursor: { uniqueColumn: 'order_id', values: NULL_LEADING_CURSOR },
      sort: [
        { column: 'delivery_date', direction: 'asc' },
        { column: 'order_id', direction: 'asc' },
      ],
    });
    const placeholders = new Set(result.text.match(/\$\d+/g));

    expect(placeholders.size).toBe(result.values.length);
  });

  it('compares by the place in a list of codes, bound after the cursor values', () => {
    expect(
      buildKeysetClause({
        cursor: { uniqueColumn: 'order_id', values: ['open', 4821] },
        sort: [
          {
            column: 'status',
            direction: 'desc',
            order: { codes: ['open', 'closed'] },
          },
          { column: 'order_id', direction: 'asc' },
        ],
        startParamIndex: 2,
      }),
    ).toStrictEqual({
      nextParamIndex: 5,
      text:
        `((${place('"status"')} < ${place('$2')}) OR ` +
        `(${place('"status"')} IS NOT DISTINCT FROM ${place('$2')} AND ("order_id" > $3 OR "order_id" IS NULL)))`,
      values: ['open', 4821, ['open', 'closed']],
    });
  });

  it('rejects a cursor column outside an optional allowedColumns list', () => {
    expect(() =>
      buildKeysetClause({
        allowedColumns: ['order_id'],
        cursor: { uniqueColumn: 'order_id', values: ['2026-01-04', 4821] },
        sort: ORDER_DATE_DESC_THEN_ID,
      }),
    ).toThrow(/not in the allowed list/);
  });

  it('rejects an unsafe cursor column name', () => {
    expect(() =>
      buildKeysetClause({
        cursor: { uniqueColumn: 'order_id', values: [1, 2] },
        sort: [
          { column: 'order_id; DROP TABLE orders', direction: 'asc' },
          { column: 'order_id', direction: 'asc' },
        ],
      }),
    ).toThrow(/Unsafe identifier/);
  });
});
