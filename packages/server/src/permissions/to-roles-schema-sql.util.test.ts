import { describe, expect, it } from 'vite-plus/test';

import { toRolesSchemaSql } from './to-roles-schema-sql.util.ts';

const IGNORED_AND_REDACTED = "'{updated_at,updated_by}', '{}'";

const auditTriggers = [
  ['permissions', "'{key}'"],
  ['roles', "'{id}'"],
  ['role_permissions', "'{role_id,permission_key}'"],
  ['user_roles', "'{user_id,role_id}'"],
]
  .map(
    ([table, key]) => `CREATE TRIGGER audit_row_stamp
  BEFORE INSERT OR UPDATE ON "app"."${table}"
  FOR EACH ROW EXECUTE FUNCTION "app".audit_row();
CREATE TRIGGER audit_row_log
  AFTER INSERT OR UPDATE OR DELETE ON "app"."${table}"
  FOR EACH ROW EXECUTE FUNCTION "app".audit_row(${key}, ${IGNORED_AND_REDACTED});`,
  )
  .join('\n');

describe('toRolesSchemaSql', () => {
  it('creates the four tables, their policies, grants, guards and change-log triggers, and the log view', () => {
    expect(
      toRolesSchemaSql({
        appRole: 'app_user',
        membersTable: 'memberships',
        schema: 'app',
      }),
    ).toBe(
      `CREATE TABLE "app"."permissions" (
  key text PRIMARY KEY,
  resource text NOT NULL,
  action text NOT NULL,
  retired_at timestamptz,
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  UNIQUE (resource, action),
  CHECK (key = action || '_' || resource)
);
CREATE TABLE "app"."roles" (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  id uuid NOT NULL DEFAULT uuidv7(),
  key text NOT NULL,
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, key),
  CONSTRAINT roles_key_snake_case CHECK (key ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*$'),
  CONSTRAINT roles_system_is_owner CHECK (is_system = (key = 'owner'))
);
CREATE TABLE "app"."role_permissions" (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  role_id uuid NOT NULL,
  permission_key text NOT NULL REFERENCES "app"."permissions" (key),
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  PRIMARY KEY (tenant_id, role_id, permission_key),
  FOREIGN KEY (tenant_id, role_id) REFERENCES "app"."roles" (tenant_id, id) ON DELETE CASCADE
);
CREATE TABLE "app"."user_roles" (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  PRIMARY KEY (tenant_id, user_id, role_id),
  FOREIGN KEY (tenant_id, user_id) REFERENCES "app"."memberships" (tenant_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id, role_id) REFERENCES "app"."roles" (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX user_roles_role ON "app"."user_roles" (tenant_id, role_id);
ALTER TABLE "app"."roles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "app"."roles" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "app"."roles"
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE "app"."role_permissions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "app"."role_permissions" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "app"."role_permissions"
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE "app"."user_roles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "app"."user_roles" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "app"."user_roles"
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT ON TABLE "app"."permissions" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."roles" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."role_permissions" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."user_roles" TO "app_user";
CREATE FUNCTION "app".guard_system_role()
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
  FOR EACH ROW EXECUTE FUNCTION "app".guard_system_role();
CREATE FUNCTION "app".guard_system_role_grant()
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
  FOR EACH ROW EXECUTE FUNCTION "app".guard_system_role_grant();
${auditTriggers}
CREATE VIEW "app"."roles_log" WITH (security_invoker = true) AS
SELECT id, tenant_id, table_name, row_key, action, changes, actor_id, actor_kind, at, transaction_id
FROM "app"."audit_log"
WHERE table_name IN ('roles', 'role_permissions', 'user_roles');
GRANT SELECT ON TABLE "app"."roles_log" TO "app_user";`,
    );
  });

  it.each([
    { appRole: 'App' },
    { membersTable: 'memberships"; --' },
    { schema: 'app"; --' },
  ])('refuses an unsafe name in %j', (unsafe) => {
    expect(() =>
      toRolesSchemaSql({
        appRole: 'app_user',
        membersTable: 'memberships',
        schema: 'app',
        ...unsafe,
      }),
    ).toThrow('Unsafe identifier');
  });
});
