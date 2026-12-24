import { describe, expect, it } from 'vite-plus/test';

import { toSystemRoleGuardSql } from './to-system-role-guard-sql.util.ts';

describe('toSystemRoleGuardSql', () => {
  it('refuses deleting the system role or changing its identity or is_system, and lets its name change', () => {
    expect(toSystemRoleGuardSql({ schema: 'app' })).toBe(
      `CREATE FUNCTION "app".guard_system_role()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, "app", pg_temp
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_system THEN
      RAISE EXCEPTION 'The system role "%" cannot be deleted.', OLD.key
        USING ERRCODE = 'restrict_violation';
    END IF;

    RETURN OLD;
  END IF;

  IF NEW.is_system IS DISTINCT FROM OLD.is_system THEN
    RAISE EXCEPTION 'The role "%" cannot become or stop being the system role.', OLD.key
      USING ERRCODE = 'restrict_violation';
  END IF;

  IF OLD.is_system AND (NEW.tenant_id, NEW.id, NEW.key) IS DISTINCT FROM (OLD.tenant_id, OLD.id, OLD.key) THEN
    RAISE EXCEPTION 'Only the name and description of the system role "%" can change.', OLD.key
      USING ERRCODE = 'restrict_violation';
  END IF;

  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION "app".guard_system_role() FROM PUBLIC;
CREATE TRIGGER system_role_guard
  BEFORE UPDATE OR DELETE ON "app"."roles"
  FOR EACH ROW EXECUTE FUNCTION "app".guard_system_role();`,
    );
  });

  it.each(['app"; --', 'App'])('refuses the unsafe schema %j', (schema) => {
    expect(() => toSystemRoleGuardSql({ schema })).toThrow('Unsafe identifier');
  });
});
