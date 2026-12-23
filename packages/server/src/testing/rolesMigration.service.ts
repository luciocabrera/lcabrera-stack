/**
 * The migration the permission and role suites share: a tenants table, a members table
 * under the tenant policy, the app role, the change log and the generated roles schema,
 * in the order the README gives them.
 */

import { toAuditFunctionSql } from '../audit/to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from '../audit/to-audit-log-table-sql.util.ts';
import { toRolesSchemaSql } from '../permissions/to-roles-schema-sql.util.ts';
import {
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';

type ToRolesMigrationSqlArgs = {
  readonly app: string;
  readonly owner: string;
  readonly schema: string;
};

export const toRolesMigrationSql = ({
  app,
  owner,
  schema,
}: ToRolesMigrationSqlArgs) => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${schema} AUTHORIZATION ${owner};
SET ROLE ${owner};
CREATE TABLE ${schema}.tenants (id uuid PRIMARY KEY, key text NOT NULL UNIQUE, name text NOT NULL);
CREATE TABLE ${schema}.memberships (
  ${TENANT_ID_COLUMN_SQL} REFERENCES ${schema}.tenants (id),
  user_id uuid NOT NULL,
  status text NOT NULL,
  PRIMARY KEY (tenant_id, user_id)
);
${toRowSecuritySql({ schema, table: 'memberships' })}
RESET ROLE;
${toAppRoleSql({ owner, role: app, schema, tables: ['memberships'] })}
SET ROLE ${owner};
${toAuditLogTableSql({ role: app, schema })}
${toAuditFunctionSql({ schema })}
${toRolesSchemaSql({ appRole: app, membersTable: 'memberships', schema })}
RESET ROLE;`;
