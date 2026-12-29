import { describe, expect, it } from 'vite-plus/test';

import { toGlobalTableSortSigns } from './toGlobalTableSortSigns.util';

describe('toGlobalTableSortSigns', () => {
  it('keeps the tables whose signs are hidden', () => {
    expect(
      toGlobalTableSortSigns({ orders: 'hidden', people: 'shown', visits: 1 }),
    ).toStrictEqual({ orders: 'hidden' });
  });
});
