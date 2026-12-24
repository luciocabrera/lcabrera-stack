import { describe, expect, it } from 'vite-plus/test';

import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import { toRolesLogViewSql } from './to-roles-log-view-sql.util.ts';
import { toRolesSchemaSql } from './to-roles-schema-sql.util.ts';
import { toRolesTablesSql } from './to-roles-tables-sql.util.ts';
import { toSystemRoleGrantGuardSql } from './to-system-role-grant-guard-sql.util.ts';
import { toSystemRoleGuardSql } from './to-system-role-guard-sql.util.ts';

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
  it('puts the tables, their policies, the grants, the guards, the change-log triggers and the log view in order', () => {
    expect(
      toRolesSchemaSql({
        appRole: 'app_user',
        membersTable: 'memberships',
        schema: 'app',
      }),
    ).toBe(
      [
        toRolesTablesSql({ membersTable: 'memberships', schema: 'app' }),
        toRowSecuritySql({ schema: 'app', table: 'roles' }),
        toRowSecuritySql({ schema: 'app', table: 'role_permissions' }),
        toRowSecuritySql({ schema: 'app', table: 'user_roles' }),
        `GRANT SELECT ON TABLE "app"."permissions" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."roles" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."role_permissions" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."user_roles" TO "app_user";`,
        toSystemRoleGuardSql({ schema: 'app' }),
        toSystemRoleGrantGuardSql({ schema: 'app' }),
        auditTriggers,
        toRolesLogViewSql({ appRole: 'app_user', schema: 'app' }),
      ].join('\n'),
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
