import { describe, expect, it } from 'vite-plus/test';

import { getSliceStorageKey } from './getSliceStorageKey.util';

describe('getSliceStorageKey', () => {
  it('appends the slice to the storage key', () => {
    expect(
      getSliceStorageKey({ persistenceKey: 'grid', slice: 'sorting' }),
    ).toBe('table-state-grid-sorting');
  });

  it('scopes the key with appId when provided', () => {
    expect(
      getSliceStorageKey({
        appId: 'my-app',
        persistenceKey: 'grid',
        slice: 'uiFlags',
      }),
    ).toBe('table-state-my-app-grid-uiFlags');
  });
});
