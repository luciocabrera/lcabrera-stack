import { describe, expect, it } from 'vite-plus/test';

import { toGlobalTableQuickActions } from './toGlobalTableQuickActions.util';

describe('toGlobalTableQuickActions', () => {
  it('keeps the lists it knows, an empty one included', () => {
    expect(
      toGlobalTableQuickActions({
        orders: ['view'],
        visits: [],
        wrong: ['print'],
      }),
    ).toStrictEqual({ orders: ['view'], visits: [] });
  });
});
