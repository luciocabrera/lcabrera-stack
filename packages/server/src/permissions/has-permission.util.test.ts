import { describe, expect, it } from 'vite-plus/test';

import { hasPermission } from './has-permission.util.ts';

const permissions = new Set(['read_notes', 'read_own_notes']);

describe('hasPermission', () => {
  it.each([
    { expected: true, key: 'read_notes' },
    { expected: true, key: 'read_own_notes' },
    { expected: false, key: 'update_notes' },
  ])('answers $expected for $key', ({ expected, key }) => {
    expect(hasPermission({ key, permissions })).toBe(expected);
  });
});
