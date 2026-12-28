import { describe, expect, it } from 'vite-plus/test';

import { toGlobalTableViews } from './toGlobalTableViews.util';

describe('toGlobalTableViews', () => {
  it.each([[undefined], ['cards'], [1], [['cards']]])(
    'returns undefined for %j',
    (value) => {
      expect(toGlobalTableViews(value)).toBeUndefined();
    },
  );

  it('keeps each known view and drops the others', () => {
    expect(
      toGlobalTableViews({
        invoices: 'table',
        people: 'list',
        prices: true,
        visits: 'cards',
      }),
    ).toEqual({ invoices: 'table', visits: 'cards' });
  });
});
