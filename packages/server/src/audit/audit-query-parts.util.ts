/**
 * What the statements of `readAuditLog` and `readAuditSaves` share. Key and parent values
 * are compared as text, so an id matches whether the caller holds it as a number or as the
 * text `pg` answers for a bigint. With targets, the entries of the named tables are picked
 * first, in a materialized step: their index is the only one row-level security leaves
 * usable, and without the step Postgres walks the whole log in time order instead.
 */

import type { AuditFilters } from './audit.types.ts';

import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { toAuditTargetRows } from './to-audit-target-rows.util.ts';

export const AUDIT_ENTRY_COLUMNS_SQL = `entry.id, entry.table_name, entry.row_key::text AS row_key, entry.action,
  entry.changes::text AS changes, entry.actor_id, entry.actor_kind, entry.at,
  entry.transaction_id::text AS transaction_id,
  to_char(entry.at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_at`;

export const AUDIT_FILTERS_SQL = `entry.tenant_id = ${CURRENT_TENANT_SQL}
  AND ($1::uuid IS NULL OR entry.id = $1)
  AND ($2::uuid IS NULL OR entry.actor_id = $2)
  AND ($3::text[] IS NULL OR entry.actor_kind = ANY ($3))
  AND ($4::text[] IS NULL OR entry.action = ANY ($4))
  AND ($5::timestamptz IS NULL OR entry.at >= $5)
  AND ($6::timestamptz IS NULL OR entry.at < $6)
  AND ($7::text IS NULL OR entry.transaction_id = $7::xid8)
  AND ($8::text[] IS NULL OR entry.table_name = ANY ($8))`;

export const toAuditFilterValues = (filters: AuditFilters) => [
  filters.entryId,
  filters.actorId,
  filters.actorKinds,
  filters.actions,
  filters.from,
  filters.to,
  filters.transactionId,
  filters.tables,
];

export const toAuditTargetValues = ({
  targets,
}: Pick<AuditFilters, 'targets'>) =>
  targets === undefined
    ? []
    : [toAuditTargetRows(targets), targets.map(({ table }) => table)];

type ToAuditHistorySqlArgs = {
  /** The place of `toAuditTargetValues` among the statement's values. */
  readonly firstParameter: number;
  readonly log: string;
};

export const toAuditHistorySql = ({
  firstParameter,
  log,
}: ToAuditHistorySqlArgs) => {
  const tables = `$${firstParameter + 1}::text[]`;

  return `target AS MATERIALIZED (
  SELECT * FROM jsonb_to_recordset($${firstParameter}::jsonb)
    AS item(table_name text, row_key jsonb, parent_column text, parent_value text)
), child AS MATERIALIZED (
  SELECT mention.table_name, mention.row_key
  FROM target
  JOIN ${log} AS mention ON mention.table_name = target.table_name
  WHERE mention.tenant_id = ${CURRENT_TENANT_SQL}
    AND mention.table_name = ANY (${tables})
    AND CASE WHEN mention.action = 'update'
      THEN target.parent_value IN (
        mention.changes -> target.parent_column ->> 0,
        mention.changes -> target.parent_column ->> 1
      )
      ELSE target.parent_value = mention.changes ->> target.parent_column
    END
), history AS MATERIALIZED (
  SELECT item.*
  FROM ${log} AS item
  WHERE item.tenant_id = ${CURRENT_TENANT_SQL}
    AND item.table_name = ANY (${tables})
    AND (
      (item.table_name, item.row_key) IN (SELECT table_name, row_key FROM child)
      OR EXISTS (
        SELECT 1 FROM target
        WHERE target.table_name = item.table_name
          AND target.parent_column IS NULL
          AND NOT EXISTS (
            SELECT 1 FROM jsonb_each_text(target.row_key) AS part
            WHERE item.row_key ->> part.key IS DISTINCT FROM part.value
          )
      )
    )
)`;
};
