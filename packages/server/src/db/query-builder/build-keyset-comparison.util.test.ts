import { describe, expect, it } from 'vite-plus/test';

import { buildKeysetComparison } from './build-keyset-comparison.util.ts';

describe('buildKeysetComparison', () => {
  it('advances past a non-null value ascending, and past the NULL group with it', () => {
    expect(
      buildKeysetComparison({
        direction: 'asc',
        isNullValue: false,
        nulls: 'last',
        placeholder: '$1',
        quotedColumn: '"order_date"',
      }),
    ).toBe('("order_date" > $1 OR "order_date" IS NULL)');
  });

  it('has nothing to advance to past a null value ascending — NULLS LAST', () => {
    expect(
      buildKeysetComparison({
        direction: 'asc',
        isNullValue: true,
        nulls: 'last',
        placeholder: '$1',
        quotedColumn: '"order_date"',
      }),
    ).toBeUndefined();
  });

  it('advances past a non-null value descending without a NULL arm — they came first', () => {
    expect(
      buildKeysetComparison({
        direction: 'desc',
        isNullValue: false,
        nulls: 'first',
        placeholder: '$2',
        quotedColumn: '"order_date"',
      }),
    ).toBe('"order_date" < $2');
  });

  it('advances from a null value descending into every non-null row — NULLS FIRST', () => {
    expect(
      buildKeysetComparison({
        direction: 'desc',
        isNullValue: true,
        nulls: 'first',
        placeholder: '$2',
        quotedColumn: '"order_date"',
      }),
    ).toBe('"order_date" IS NOT NULL');
  });

  it.each([
    {
      direction: 'desc',
      expected: '("a" < $1 OR "a" IS NULL)',
      isNullValue: false,
      nulls: 'last',
    },
    {
      direction: 'desc',
      expected: undefined,
      isNullValue: true,
      nulls: 'last',
    },
    {
      direction: 'asc',
      expected: '"a" > $1',
      isNullValue: false,
      nulls: 'first',
    },
    {
      direction: 'asc',
      expected: '"a" IS NOT NULL',
      isNullValue: true,
      nulls: 'first',
    },
  ] as const)(
    'follows the chosen place of NULL: $direction, nulls $nulls, null cursor $isNullValue',
    ({ expected, ...entry }) => {
      expect(
        buildKeysetComparison({
          ...entry,
          placeholder: '$1',
          quotedColumn: '"a"',
        }),
      ).toBe(expected);
    },
  );
});
