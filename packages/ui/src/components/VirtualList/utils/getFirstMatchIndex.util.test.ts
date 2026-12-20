import { describe, expect, it } from 'vite-plus/test';

import { getFirstMatchIndex } from './getFirstMatchIndex.util';

describe('getFirstMatchIndex', () => {
  it.each([
    { expected: -1, searchTerm: '', shouldShowSelectAll: false, totalItems: 3 },
    {
      expected: -1,
      searchTerm: 'a',
      shouldShowSelectAll: false,
      totalItems: 0,
    },
    { expected: 0, searchTerm: 'a', shouldShowSelectAll: false, totalItems: 3 },
    { expected: 1, searchTerm: 'a', shouldShowSelectAll: true, totalItems: 3 },
  ])('resolves %o', ({ expected, ...args }) => {
    expect(getFirstMatchIndex(args)).toBe(expected);
  });
});
