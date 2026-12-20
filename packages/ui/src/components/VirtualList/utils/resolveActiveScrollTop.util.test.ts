import { describe, expect, it } from 'vite-plus/test';

import { resolveActiveScrollTop } from './resolveActiveScrollTop.util';

const base = { containerHeight: 100, itemHeight: 20 };

describe('resolveActiveScrollTop', () => {
  it.each([
    { activeIndex: 3, expected: 10, scrollTop: 10 },
    { activeIndex: 9, expected: 100, scrollTop: 10 },
    { activeIndex: 1, expected: 20, scrollTop: 60 },
    { activeIndex: 0, expected: 0, scrollTop: 60 },
  ])('resolves %o', ({ expected, ...args }) => {
    expect(resolveActiveScrollTop({ ...base, ...args })).toBe(expected);
  });
});
