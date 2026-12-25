import { describe, expect, it } from 'vite-plus/test';

import { toRolesTargets } from './to-roles-targets.util.ts';

describe('toRolesTargets', () => {
  it('quotes the four roles tables in the schema', () => {
    expect(toRolesTargets('tenant_data')).toEqual({
      permissions: '"tenant_data"."permissions"',
      rolePermissions: '"tenant_data"."role_permissions"',
      roles: '"tenant_data"."roles"',
      userRoles: '"tenant_data"."user_roles"',
    });
  });

  it('throws for an unsafe schema', () => {
    expect(() => toRolesTargets('app; --')).toThrow(
      new Error('Unsafe identifier: "app; --"'),
    );
  });
});
