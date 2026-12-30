import { describe, expect, it } from 'vite-plus/test';

import { toQuickFiltersPatch } from './toQuickFiltersPatch.util';

const toShown = (keys: readonly string[]) =>
  keys.map((columnKey) => ({ columnKey, isShown: true }));

const PAID = { columnKey: 'paid', isShown: false };

const args = {
  current: [...toShown(['status', 'city']), PAID],
  defaults: [...toShown(['status', 'city']), PAID],
  key: 'orders',
  saved: { visits: ['room'] },
};

describe('toQuickFiltersPatch', () => {
  it.each([
    { draft: [...toShown(['status', 'city']), PAID], what: 'the same bar' },
    { draft: toShown(['status', 'city']), what: 'other hidden ones' },
  ])('has nothing for $what', ({ draft }) => {
    expect(toQuickFiltersPatch({ ...args, draft })).toStrictEqual({});
  });

  it.each([
    { draft: ['city', 'status'], what: 'another order' },
    { draft: ['status'], what: 'one less' },
    { draft: ['status', 'city', 'paid'], what: 'one more' },
    { draft: [], what: 'none left' },
  ])('keeps $what beside the choice of other tables', ({ draft }) => {
    expect(
      toQuickFiltersPatch({ ...args, draft: toShown(draft) }),
    ).toStrictEqual({ quickFilters: { orders: draft, visits: ['room'] } });
  });

  it('drops the choice when the bar is again as the app made it', () => {
    expect(
      toQuickFiltersPatch({
        ...args,
        current: toShown(['paid']),
        draft: args.defaults,
        saved: { orders: ['paid'], visits: ['room'] },
      }),
    ).toStrictEqual({ quickFilters: { visits: ['room'] } });
  });

  it('has nothing where the reader may not choose', () => {
    expect(
      toQuickFiltersPatch({ ...args, draft: toShown([]), key: undefined }),
    ).toStrictEqual({});
  });
});
