import { describe, expect, it } from 'vite-plus/test';

import { toTenantId } from './to-tenant-id.util.ts';

const TENANT = '0198c0de-0000-7000-8000-000000000001';

describe('toTenantId', () => {
  it('returns a uuid as it came', () => {
    expect(toTenantId({ tenantId: TENANT })).toBe(TENANT);
  });

  it('lowercases a uuid, so two spellings of one tenant compare equal', () => {
    expect(
      toTenantId({ tenantId: '0198C0DE-0000-7000-8000-00000000000A' }),
    ).toBe('0198c0de-0000-7000-8000-00000000000a');
  });

  it.each([
    { name: 'an empty string', tenantId: '' },
    { name: 'a tenant key', tenantId: 'acme' },
    { name: 'a uuid with a trailing space', tenantId: `${TENANT} ` },
    { name: 'a uuid without hyphens', tenantId: TENANT.replaceAll('-', '') },
    { name: 'no tenant at all', tenantId: undefined as unknown as string },
  ])('refuses $name', ({ tenantId }) => {
    expect(() => toTenantId({ tenantId })).toThrow(
      new RangeError('tenantId must be a uuid.'),
    );
  });
});
