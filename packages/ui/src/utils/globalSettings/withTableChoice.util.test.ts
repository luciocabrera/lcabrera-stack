import { describe, expect, it } from 'vite-plus/test';

import { withTableChoice } from './withTableChoice.util';

const saved = { orders: 'cards', visits: 'table' };

describe('withTableChoice', () => {
  it.each([
    {
      choice: 'table',
      expected: { orders: 'table', visits: 'table' },
      what: 'puts the choice in place of the saved one',
    },
    {
      choice: undefined,
      expected: { visits: 'table' },
      what: 'forgets the saved one without a choice',
    },
  ])('$what', ({ choice, expected }) => {
    expect(withTableChoice({ choice, key: 'orders', saved })).toStrictEqual(
      expected,
    );
  });

  it('starts from nothing where nothing was saved', () => {
    expect(
      withTableChoice({ choice: 'table', key: 'orders', saved: undefined }),
    ).toStrictEqual({ orders: 'table' });
  });
});
