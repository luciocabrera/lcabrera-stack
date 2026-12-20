import { describe, expect, it } from 'vite-plus/test';

import { resolveNextActiveIndex } from './resolveNextActiveIndex.util';

describe('resolveNextActiveIndex', () => {
  it.each([
    { activeIndex: -1, expected: 0, key: 'ArrowDown', totalItems: 3 },
    { activeIndex: 1, expected: 2, key: 'ArrowDown', totalItems: 3 },
    { activeIndex: 2, expected: 2, key: 'ArrowDown', totalItems: 3 },
    { activeIndex: -1, expected: 2, key: 'ArrowUp', totalItems: 3 },
    { activeIndex: 2, expected: 1, key: 'ArrowUp', totalItems: 3 },
    { activeIndex: 0, expected: 0, key: 'ArrowUp', totalItems: 3 },
    { activeIndex: 0, expected: 2, key: 'End', totalItems: 3 },
    { activeIndex: 2, expected: 0, key: 'Home', totalItems: 3 },
    { activeIndex: -1, expected: -1, key: 'Home', totalItems: 0 },
    { activeIndex: -1, expected: -1, key: 'ArrowDown', totalItems: 0 },
    { activeIndex: 1, expected: undefined, key: 'a', totalItems: 3 },
  ])('resolves %o', ({ expected, ...args }) => {
    expect(resolveNextActiveIndex(args)).toBe(expected);
  });
});
