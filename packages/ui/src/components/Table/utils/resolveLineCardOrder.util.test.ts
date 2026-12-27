import { describe, expect, it } from 'vite-plus/test';

import { resolveLineCardOrder } from './resolveLineCardOrder.util';

describe('resolveLineCardOrder', () => {
  it('starts after the row fields and leaves room for the values of each line', () => {
    expect([0, 1, 2].map((index) => resolveLineCardOrder(index))).toStrictEqual(
      [10, 20, 30],
    );
  });
});
