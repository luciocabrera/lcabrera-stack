import { describe, expect, it } from 'vite-plus/test';

import { toGlobalTableQuickFilters } from './toGlobalTableQuickFilters.util';

describe('toGlobalTableQuickFilters', () => {
  it('keeps the lists of names, an empty one included', () => {
    expect(
      toGlobalTableQuickFilters({
        orders: ['status', 'city'],
        visits: [],
        wrong: 'status',
      }),
    ).toStrictEqual({ orders: ['status', 'city'], visits: [] });
  });
});
