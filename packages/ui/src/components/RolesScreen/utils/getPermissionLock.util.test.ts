import { describe, expect, it } from 'vite-plus/test';

import { getPermissionLock } from './getPermissionLock.util';

const LABELS = { notGrantable: 'Not yours', retired: 'Gone' };

describe('getPermissionLock', () => {
  it.each([
    { expected: undefined, grantable: undefined, isRetired: false },
    { expected: undefined, grantable: ['read_a'], isRetired: false },
    { expected: 'Not yours', grantable: [], isRetired: false },
    { expected: 'Gone', grantable: undefined, isRetired: true },
    { expected: 'Gone', grantable: [], isRetired: true },
  ])(
    'locks a key that is retired: $isRetired, grantable from $grantable, with $expected',
    ({ expected, grantable, isRetired }) => {
      expect(
        getPermissionLock({
          grantableKeys: grantable && new Set(grantable),
          labels: LABELS,
          permission: {
            action: 'read',
            isRetired,
            key: 'read_a',
            resource: 'a',
          },
        }),
      ).toBe(expected);
    },
  );

  it('leaves a permission that does not say it is retired open', () => {
    expect(
      getPermissionLock({
        grantableKeys: undefined,
        labels: LABELS,
        permission: { action: 'read', key: 'read_a', resource: 'a' },
      }),
    ).toBeUndefined();
  });
});
