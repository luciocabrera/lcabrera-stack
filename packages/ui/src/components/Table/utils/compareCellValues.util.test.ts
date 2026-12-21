import { getCollator } from '@lcabrera/utils/formatters/get-collator.util';
import { describe, expect, it } from 'vite-plus/test';

import { compareCellValues } from './compareCellValues.util';

const { compare: compareText } = getCollator({ options: { numeric: true } });

const JSON_NULL: unknown = JSON.parse('null');

describe('compareCellValues', () => {
  it('orders numbers by value, not by their text', () => {
    expect(compareCellValues({ compareText, left: 9, right: 10 })).toBeLessThan(
      0,
    );
    expect(
      compareCellValues({ compareText, left: 10, right: 9 }),
    ).toBeGreaterThan(0);
    expect(compareCellValues({ compareText, left: 3, right: 3 })).toBe(0);
  });

  it('orders strings alphabetically', () => {
    expect(
      compareCellValues({ compareText, left: 'Alpha', right: 'Beta' }),
    ).toBeLessThan(0);
  });

  it('orders booleans false before true', () => {
    expect(
      compareCellValues({ compareText, left: false, right: true }),
    ).toBeLessThan(0);
  });

  it('orders dates by time', () => {
    expect(
      compareCellValues({
        compareText,
        left: new Date('2024-01-02'),
        right: new Date('2024-01-01'),
      }),
    ).toBeGreaterThan(0);
  });

  it('places a missing value after a present one', () => {
    expect(
      compareCellValues({ compareText, left: JSON_NULL, right: 1 }),
    ).toBeGreaterThan(0);
    expect(
      compareCellValues({ compareText, left: 'a', right: undefined }),
    ).toBeLessThan(0);
    expect(
      compareCellValues({ compareText, left: JSON_NULL, right: undefined }),
    ).toBe(0);
  });

  it('orders an empty string as a value, before other text, as Postgres does', () => {
    expect(
      compareCellValues({ compareText, left: '', right: JSON_NULL }),
    ).toBeLessThan(0);
    expect(
      compareCellValues({ compareText, left: '', right: 'a' }),
    ).toBeLessThan(0);
  });

  it('orders NaN after every other number and level with another NaN', () => {
    expect(
      compareCellValues({ compareText, left: Number.NaN, right: 5 }),
    ).toBeGreaterThan(0);
    expect(
      compareCellValues({ compareText, left: 5, right: Number.NaN }),
    ).toBeLessThan(0);
    expect(
      compareCellValues({ compareText, left: Number.NaN, right: Number.NaN }),
    ).toBe(0);
  });

  it('compares objects through their JSON text', () => {
    expect(
      compareCellValues({ compareText, left: { a: 1 }, right: { a: 2 } }),
    ).toBeLessThan(0);
  });
});
