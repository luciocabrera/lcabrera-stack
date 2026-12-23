import { describe, expect, it } from 'vite-plus/test';

import { assertRetention } from './assert-retention.util.ts';

describe('assertRetention', () => {
  it('accepts a whole count and a positive age', () => {
    expect(() => {
      assertRetention({ count: 1 });
      assertRetention({ maxAgeDays: 0.5 });
      assertRetention({ maxAgeDays: 30 });
    }).not.toThrow();
  });

  it.each([0, -1, 1.5, Number.NaN])('refuses the count %s', (count) => {
    expect(() => {
      assertRetention({ count });
    }).toThrow(
      new RangeError(
        `retention.count must be a whole number from 1 to ${String(Number.MAX_SAFE_INTEGER)}.`,
      ),
    );
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses the age %s',
    (maxAgeDays) => {
      expect(() => {
        assertRetention({ maxAgeDays });
      }).toThrow(
        new RangeError('retention.maxAgeDays must be a positive number.'),
      );
    },
  );
});
