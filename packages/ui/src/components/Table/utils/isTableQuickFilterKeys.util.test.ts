import { describe, expect, it } from 'vite-plus/test';

import { isTableQuickFilterKeys } from './isTableQuickFilterKeys.util';

describe('isTableQuickFilterKeys', () => {
  it.each([
    { expected: true, value: [] },
    { expected: true, value: ['status', 'city'] },
    { expected: false, value: ['status', 1] },
    { expected: false, value: 'status' },
    { expected: false, value: undefined },
  ])('is $expected for $value', ({ expected, value }) => {
    expect(isTableQuickFilterKeys(value)).toBe(expected);
  });
});
