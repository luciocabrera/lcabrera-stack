---
'@lcabrera/server': minor
---

`@lcabrera/server/audit/*` returns the SQL for a change log in Postgres 18, for an app to paste into its migrations:

- `toAuditLogTableSql`, the `audit_log` table with the tenant policy, on which the app role gets `SELECT` only: it can read the log but not write it, and only the trigger appends;
- `toAuditFunctionSql`, `audit_row()`, the one `SECURITY DEFINER` trigger function every audited table shares;
- `toAuditTriggerSql({ schema, table, key, ignore, redact })`, the two triggers that put one table in the log.

The trigger sets `created_at` and `created_by` on insert and `updated_at` and `updated_by` on every write, and keeps the old `created_*` values on update. Each insert, update and delete appends one row: the key as JSON, the new row, the changed columns as `[old, new]`, or the old row, with the actor, the tenant and `pg_current_xact_id()`. An update that changes only ignored columns, which always include `updated_at` and `updated_by`, writes no log row. A redacted column is logged as changed, or present in a snapshot, with no value. The actor comes from `app.actor_id` and `app.actor_kind`: a missing or empty setting is logged as kind `system` with no actor id, and the write still succeeds. A table without a `tenant_id` column is logged under the transaction's `app.tenant_id`, or under no tenant, a row only a role that bypasses row-level security can read.
