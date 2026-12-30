import { describe, expect, it } from 'vite-plus/test';

import { toDatesFilter } from './toDatesFilter.util';

describe('toDatesFilter', () => {
  it('filters between two days', () => {
    expect(toDatesFilter('2026-05-01/2026-06-30')).toStrictEqual({
      operator: 'between',
      type: 'date',
      value: '2026-05-01',
      value2: '2026-06-30',
    });
  });

  it('holds no filter for an empty text', () => {
    expect(toDatesFilter('')).toBeUndefined();
  });
});
