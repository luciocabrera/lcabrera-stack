import { describe, expect, it } from 'vite-plus/test';

import { countCacheMarks } from './countCacheMarks.util.ts';

describe('countCacheMarks', () => {
  it('counts every mark, whatever quotes the minifier chose', () => {
    expect(
      countCacheMarks(
        't[0]===Symbol.for(`react.memo_cache_sentinel`)||t[1]===Symbol.for("react.memo_cache_sentinel")',
      ),
    ).toBe(2);
  });

  it('counts none in code without a cache', () => {
    expect(countCacheMarks('const a = Symbol.for("react.element");')).toBe(0);
  });
});
