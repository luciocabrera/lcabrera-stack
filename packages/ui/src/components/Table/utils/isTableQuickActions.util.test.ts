import { describe, expect, it } from 'vite-plus/test';

import { isTableQuickActions } from './isTableQuickActions.util';

describe('isTableQuickActions', () => {
  it.each([
    { expected: true, value: [] },
    { expected: true, value: ['view', 'sortSigns'] },
    { expected: false, value: ['view', 'density'] },
    { expected: false, value: 'view' },
    { expected: false, value: undefined },
  ])('is $expected for $value', ({ expected, value }) => {
    expect(isTableQuickActions(value)).toBe(expected);
  });
});
