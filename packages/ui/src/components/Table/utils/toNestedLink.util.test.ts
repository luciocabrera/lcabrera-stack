import { describe, expect, it } from 'vite-plus/test';

import { toNestedLink } from './toNestedLink.util';

describe('toNestedLink', () => {
  it('keeps the search string and the scroll position of a nested route', () => {
    expect(
      toNestedLink({ isNested: true, search: '?sorting=a', to: 'view/7' }),
    ).toEqual({ preventScrollReset: true, to: 'view/7?sorting=a' });
  });

  it.each([false, undefined])(
    'gives the address alone when isNested is %s',
    (isNested) => {
      expect(
        toNestedLink({ isNested, search: '?sorting=a', to: 'view/7' }),
      ).toEqual({ to: 'view/7' });
    },
  );
});
