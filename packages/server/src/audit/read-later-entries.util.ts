/**
 * What happened to each row after the entries being undone. "After" is the order of the
 * entry ids, which carry the moment of the write: `at` is when its transaction began, and
 * one that began earlier can write the row later.
 */

import type { TransactionClient } from '../db/db.types.ts';
import type { AuditAction } from './audit.types.ts';
import type { RevertedRow } from './to-reverted-rows.util.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { AUDIT_LOG_TABLE } from './audit.constants.ts';

export type LaterEntry = {
  readonly action: AuditAction;
  readonly columns: readonly string[];
};

type LaterRow = LaterEntry & { readonly last_id: string };

type ReadLaterEntriesArgs = {
  readonly rows: readonly RevertedRow[];
  readonly schema: string;
  readonly tx: TransactionClient;
};

export const readLaterEntries = async ({
  rows,
  schema,
  tx,
}: ReadLaterEntriesArgs) => {
  const wanted = rows.map(({ lastEntryId, rowKey, table }) => ({
    last_id: lastEntryId,
    row_key: rowKey,
    table_name: table,
  }));

  const { rows: later } = await runQuery<LaterRow>({
    text: `SELECT wanted.last_id, entry.action,
  ARRAY(SELECT jsonb_object_keys(entry.changes)) AS columns
FROM jsonb_to_recordset($1::jsonb) AS wanted(last_id uuid, row_key jsonb, table_name text)
JOIN ${toSessionTarget({ schema, table: AUDIT_LOG_TABLE })} AS entry
  ON entry.table_name = wanted.table_name AND entry.id > wanted.last_id
WHERE entry.tenant_id = ${CURRENT_TENANT_SQL}
  AND entry.table_name = ANY ($2::text[])
  AND NOT EXISTS (
    SELECT 1 FROM jsonb_each_text(wanted.row_key) AS part
    WHERE entry.row_key ->> part.key IS DISTINCT FROM part.value
  )`,
    tx,
    values: [JSON.stringify(wanted), rows.map(({ table }) => table)],
  });

  return ({
    lastEntryId,
  }: Pick<RevertedRow, 'lastEntryId'>): readonly LaterEntry[] =>
    later.filter(({ last_id }) => last_id === lastEntryId);
};
