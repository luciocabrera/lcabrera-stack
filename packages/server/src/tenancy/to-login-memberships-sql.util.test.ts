import { describe, expect, it } from 'vite-plus/test';

import { toLoginMembershipsSql } from './to-login-memberships-sql.util.ts';

const args = {
  memberships: 'memberships',
  role: 'app_user',
  schema: 'app',
  tenants: 'tenants',
};

describe('toLoginMembershipsSql', () => {
  it('reads the active and invited memberships of one user across tenants', () => {
    expect(toLoginMembershipsSql(args))
      .toBe(`CREATE OR REPLACE FUNCTION "app".login_memberships(user_id "app"."memberships".user_id%TYPE)
RETURNS TABLE (
  tenant_id "app"."memberships".tenant_id%TYPE,
  key "app"."tenants".key%TYPE,
  name "app"."tenants".name%TYPE,
  status "app"."memberships".status%TYPE
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, "app", pg_temp
AS $$
  SELECT membership.tenant_id, tenant.key, tenant.name, membership.status
  FROM "app"."memberships" AS membership
  JOIN "app"."tenants" AS tenant ON tenant.id = membership.tenant_id
  WHERE membership.user_id = login_memberships.user_id
    AND membership.status IN ('active', 'invited')
$$;
REVOKE ALL ON FUNCTION "app".login_memberships FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "app".login_memberships TO "app_user";`);
  });

  it.each([
    { memberships: 'Memberships' },
    { tenants: 'tenants"' },
    { schema: 'x y' },
    { role: '1role' },
  ])('refuses an unsafe name in %j', (unsafe) => {
    expect(() => toLoginMembershipsSql({ ...args, ...unsafe })).toThrow(
      'Unsafe identifier',
    );
  });
});
