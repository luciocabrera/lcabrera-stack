import { describe, expect, it } from 'vite-plus/test';

import { assertWholeNumber } from './assert-whole-number.util.ts';

describe('assertWholeNumber', () => {
  it.each([1, 2, 10])('accepts %s', (value) => {
    expect(() => {
      assertWholeNumber({ max: 10, name: 'limit', value });
    }).not.toThrow();
  });

  it.each([0, -1, 1.5, 11, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses %s',
    (value) => {
      expect(() => {
        assertWholeNumber({ max: 10, name: 'limit', value });
      }).toThrow(new RangeError('limit must be a whole number from 1 to 10.'));
    },
  );

  it('has the largest safe integer as its own maximum', () => {
    expect(() => {
      assertWholeNumber({ name: 'limit', value: Number.MAX_SAFE_INTEGER });
    }).not.toThrow();
    expect(() => {
      assertWholeNumber({ name: 'limit', value: Number.MAX_VALUE });
    }).toThrow(RangeError);
  });
});
