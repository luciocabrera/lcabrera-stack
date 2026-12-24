import { describe, expect, it } from 'vite-plus/test';

import { toSystemRoleGrantGuardSql } from './to-system-role-grant-guard-sql.util.ts';

describe('toSystemRoleGrantGuardSql', () => {
  it('refuses a role_permissions row that points at the system role', () => {
    expect(toSystemRoleGrantGuardSql({ schema: 'app' })).toBe(
      `CREATE FUNCTION "app".guard_system_role_grant()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, "app", pg_temp
AS $$
BEGIN
  IF EXISTS (
    SELECT FROM "app"."roles"
    WHERE tenant_id = NEW.tenant_id AND id = NEW.role_id AND is_system
  ) THEN
    RAISE EXCEPTION 'The system role holds every key, so it takes no rows in role_permissions.'
      USING ERRCODE = 'restrict_violation';
  END IF;

  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION "app".guard_system_role_grant() FROM PUBLIC;
CREATE TRIGGER system_role_guard
  BEFORE INSERT OR UPDATE ON "app"."role_permissions"
  FOR EACH ROW EXECUTE FUNCTION "app".guard_system_role_grant();`,
    );
  });

  it.each(['app"; --', 'App'])('refuses the unsafe schema %j', (schema) => {
    expect(() => toSystemRoleGrantGuardSql({ schema })).toThrow(
      'Unsafe identifier',
    );
  });
});
