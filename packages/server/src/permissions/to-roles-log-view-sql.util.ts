import { AUDIT_LOG_TABLE } from '../audit/audit.constants.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { ROLE_TENANT_TABLES, ROLES_LOG_VIEW } from './permissions.constants.ts';

type ToRolesLogViewSqlArgs = {
  readonly appRole: string;
  readonly schema: string;
};

export const toRolesLogViewSql = ({
  appRole,
  schema,
}: ToRolesLogViewSqlArgs) => {
  const view = toSessionTarget({ schema, table: ROLES_LOG_VIEW });
  const tables = ROLE_TENANT_TABLES.map((table) => `'${table}'`).join(', ');

  return `CREATE VIEW ${view} WITH (security_invoker = true) AS
SELECT id, tenant_id, table_name, row_key, action, changes, actor_id, actor_kind, at, transaction_id
FROM ${toSessionTarget({ schema, table: AUDIT_LOG_TABLE })}
WHERE table_name IN (${tables});
GRANT SELECT ON TABLE ${view} TO ${toSafeName(appRole)};`;
};
