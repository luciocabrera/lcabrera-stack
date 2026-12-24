import { describe, expect, it } from 'vite-plus/test';

import { getSliceStorageKey } from './getSliceStorageKey.util';
import { isTableStateCookieKey } from './isTableStateCookieKey.util';
import { TABLE_COOKIE_SLICES } from './persistence.constants';

describe('isTableStateCookieKey', () => {
  it.each(TABLE_COOKIE_SLICES)(
    'recognises the %s key getSliceStorageKey builds',
    (slice) => {
      expect(
        isTableStateCookieKey(
          getSliceStorageKey({
            appId: 'my-app',
            persistenceKey: 'grid',
            slice,
          }),
        ),
      ).toBe(true);
      expect(
        isTableStateCookieKey(
          getSliceStorageKey({ persistenceKey: 'grid', slice }),
        ),
      ).toBe(true);
    },
  );

  it.each([
    'table-state-grid-session',
    'table-state--sorting',
    'table-state-sorting',
    'grid-sorting',
    'table-state-gridsorting',
    'session',
  ])('rejects %s', (name) => {
    expect(isTableStateCookieKey(name)).toBe(false);
  });
});
