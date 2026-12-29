import { describe, expect, it } from 'vite-plus/test';

import { getNextMenuIndex } from './getNextMenuIndex.util';

describe('getNextMenuIndex', () => {
  it.each([
    { index: 0, key: 'ArrowDown', next: 1 },
    { index: 2, key: 'ArrowDown', next: 0 },
    { index: 2, key: 'ArrowUp', next: 1 },
    { index: 0, key: 'ArrowUp', next: 2 },
    { index: 1, key: 'End', next: 2 },
    { index: 1, key: 'Home', next: 0 },
    { index: 1, key: 'Tab', next: undefined },
  ])('goes from $index to $next with $key', ({ index, key, next }) => {
    expect(getNextMenuIndex({ count: 3, index, key })).toBe(next);
  });
});
