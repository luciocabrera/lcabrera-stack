const CACHE_MARK = 'react.memo_cache_sentinel';

export const countCacheMarks = (code: string) =>
  code.split(CACHE_MARK).length - 1;
