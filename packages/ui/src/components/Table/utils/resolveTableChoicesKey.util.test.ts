import { describe, expect, it } from 'vite-plus/test';

import { resolveTableChoicesKey } from './resolveTableChoicesKey.util';

describe('resolveTableChoicesKey', () => {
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
        resolveTableChoicesKey({
          canSaveChoices: true,
          persistenceKey,
          viewSwitchKey,
        }),
      ).toBe(expected);
    },
  );

  it('is nothing where a choice cannot be saved', () => {
    expect(
      resolveTableChoicesKey({ canSaveChoices: false, viewSwitchKey: 'v' }),
    ).toBeUndefined();
  });
});
