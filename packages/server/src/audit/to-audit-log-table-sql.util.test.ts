import { describe, expect, it } from 'vite-plus/test';

import { toAuditLogTableSql } from './to-audit-log-table-sql.util.ts';

describe('toAuditLogTableSql', () => {
  it('creates the log table under the tenant policy, readable and appendable by the app role', () => {
    expect(toAuditLogTableSql({ role: 'app_user', schema: 'app' })).toBe(
      `CREATE TABLE "app"."audit_log" (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id uuid DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  table_name text NOT NULL,
  row_key jsonb NOT NULL,
  action text NOT NULL,
  changes jsonb NOT NULL,
  actor_id uuid,
  actor_kind text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  transaction_id xid8 NOT NULL DEFAULT pg_current_xact_id()
);
CREATE INDEX ON "app"."audit_log" (tenant_id, at);
ALTER TABLE "app"."audit_log" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "app"."audit_log" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "app"."audit_log"
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT ON TABLE "app"."audit_log" TO "app_user";`,
    );
  });

  it.each([
    { role: 'app_user', schema: 'app"; --' },
    { role: 'App', schema: 'app' },
  ])('refuses $schema with $role', (target) => {
    expect(() => toAuditLogTableSql(target)).toThrow('Unsafe identifier');
  });
});
