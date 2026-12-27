import type { AuditPage, ReadAuditLogArgs } from './audit.types.ts';
import type { AuditLogRow } from './to-audit-entry.util.ts';

import { runQuery } from '../db/run-query.util.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { parseAuditCursor, toAuditCursor } from './audit-cursor.util.ts';
import { AUDIT_PAGE_SIZE } from './audit.constants.ts';
import { toAuditEntry } from './to-audit-entry.util.ts';
import { toAuditLogQuery } from './to-audit-log-query.util.ts';
import { toAuditTargetRows } from './to-audit-target-rows.util.ts';

export const readAuditLog = async ({
  before,
  filters = {},
  limit = filters.transactionId === undefined ? AUDIT_PAGE_SIZE : undefined,
  redact = {},
  schema,
  tx,
}: ReadAuditLogArgs): Promise<AuditPage> => {
  if (limit !== undefined) {
    assertWholeNumber({
      max: Number.MAX_SAFE_INTEGER - 1,
      name: 'limit',
      value: limit,
    });
  }

  const { targets } = filters;
  const redactedByTable = new Map(Object.entries(redact));
  const cursor = before === undefined ? undefined : parseAuditCursor(before);

  const { rows } = await runQuery<AuditLogRow>({
    text: toAuditLogQuery({ hasTargets: targets !== undefined, schema }),
    tx,
    values: [
      filters.entryId,
      filters.actorId,
      filters.actorKinds,
      filters.actions,
      filters.from,
      filters.to,
      filters.transactionId,
      filters.tables,
      cursor?.at,
      cursor?.transactionId,
      cursor?.id,
      limit === undefined ? undefined : limit + 1,
      ...(targets === undefined
        ? []
        : [toAuditTargetRows(targets), targets.map(({ table }) => table)]),
    ],
  });

  const page = rows.slice(0, limit);
  const last = rows[page.length] === undefined ? undefined : page.at(-1);

  return {
    entries: page.map((row) =>
      toAuditEntry({
        redacted: redactedByTable.get(row.table_name) ?? [],
        row,
      }),
    ),
    nextCursor:
      last &&
      toAuditCursor({
        at: last.cursor_at,
        id: last.id,
        transactionId: last.transaction_id,
      }),
  };
};
