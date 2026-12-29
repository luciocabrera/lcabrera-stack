import { describe, expect, it } from 'vite-plus/test';

import { resolveSortSignKey } from './resolveSortSignKey.util';

describe('resolveSortSignKey', () => {
  it.each([
    { expected: 'v', persistenceKey: 'p', viewSwitchKey: 'v' },
    { expected: 'p', persistenceKey: 'p', viewSwitchKey: undefined },
    { expected: undefined, persistenceKey: '', viewSwitchKey: undefined },
    {
      expected: undefined,
      persistenceKey: undefined,
      viewSwitchKey: undefined,
    },
  ])(
    'is $expected for $viewSwitchKey and $persistenceKey',
    ({ expected, persistenceKey, viewSwitchKey }) => {
      expect(
        resolveSortSignKey({
          canSaveChoices: true,
          persistenceKey,
          viewSwitchKey,
        }),
      ).toBe(expected);
    },
  );

  it('is nothing where a choice cannot be saved', () => {
    expect(
      resolveSortSignKey({ canSaveChoices: false, viewSwitchKey: 'v' }),
    ).toBeUndefined();
  });
});
