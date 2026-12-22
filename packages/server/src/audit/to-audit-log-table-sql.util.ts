import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { AUDIT_LOG_TABLE } from './audit.constants.ts';

type ToAuditLogTableSqlArgs = {
  readonly role: string;
  readonly schema: string;
};

export const toAuditLogTableSql = ({
  role,
  schema,
}: ToAuditLogTableSqlArgs) => {
  const auditLog = { schema, table: AUDIT_LOG_TABLE };
  const target = toSessionTarget(auditLog);

  return `CREATE TABLE ${target} (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id uuid DEFAULT ${CURRENT_TENANT_SQL},
  table_name text NOT NULL,
  row_key jsonb NOT NULL,
  action text NOT NULL,
  changes jsonb NOT NULL,
  actor_id uuid,
  actor_kind text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  transaction_id xid8 NOT NULL DEFAULT pg_current_xact_id()
);
CREATE INDEX ON ${target} (tenant_id, at);
${toRowSecuritySql(auditLog)}
GRANT SELECT, INSERT ON TABLE ${target} TO ${toSafeName(role)};`;
};
