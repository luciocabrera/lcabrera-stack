import { toAuditTriggerSql } from '../audit/to-audit-trigger-sql.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import {
  PERMISSIONS_TABLE,
  ROLE_PERMISSIONS_TABLE,
  ROLE_TENANT_TABLES,
  ROLES_TABLE,
  USER_ROLES_TABLE,
} from './permissions.constants.ts';
import { toRolesLogViewSql } from './to-roles-log-view-sql.util.ts';
import { toRolesTablesSql } from './to-roles-tables-sql.util.ts';
import { toSystemRoleGrantGuardSql } from './to-system-role-grant-guard-sql.util.ts';
import { toSystemRoleGuardSql } from './to-system-role-guard-sql.util.ts';

type ToRolesSchemaSqlArgs = {
  readonly appRole: string;
  readonly membersTable: string;
  readonly schema: string;
};

export const toRolesSchemaSql = ({
  appRole,
  membersTable,
  schema,
}: ToRolesSchemaSqlArgs) => {
  const roleName = toSafeName(appRole);

  return [
    toRolesTablesSql({ membersTable, schema }),
    ...ROLE_TENANT_TABLES.map((table) => toRowSecuritySql({ schema, table })),
    `GRANT SELECT ON TABLE ${toSessionTarget({ schema, table: PERMISSIONS_TABLE })} TO ${roleName};`,
    ...ROLE_TENANT_TABLES.map(
      (table) =>
        `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE ${toSessionTarget({ schema, table })} TO ${roleName};`,
    ),
    toSystemRoleGuardSql({ schema }),
    toSystemRoleGrantGuardSql({ schema }),
    toAuditTriggerSql({ key: ['key'], schema, table: PERMISSIONS_TABLE }),
    toAuditTriggerSql({ key: ['id'], schema, table: ROLES_TABLE }),
    toAuditTriggerSql({
      key: ['role_id', 'permission_key'],
      schema,
      table: ROLE_PERMISSIONS_TABLE,
    }),
    toAuditTriggerSql({
      key: ['user_id', 'role_id'],
      schema,
      table: USER_ROLES_TABLE,
    }),
    toRolesLogViewSql({ appRole, schema }),
  ].join('\n');
};
