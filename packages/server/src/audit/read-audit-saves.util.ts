import type {
  AuditAction,
  AuditSave,
  AuditSavesPage,
  AuditVerbRule,
  ReadAuditSavesArgs,
} from './audit.types.ts';
import type { AuditLogRow } from './to-audit-entry.util.ts';

import { runQuery } from '../db/run-query.util.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import {
  parseAuditSaveCursor,
  toAuditSaveCursor,
} from './audit-cursor.util.ts';
import {
  toAuditFilterValues,
  toAuditTargetValues,
} from './audit-query-parts.util.ts';
import { AUDIT_PAGE_SIZE } from './audit.constants.ts';
import { toAuditEntry } from './to-audit-entry.util.ts';
import { toAuditSavesQuery } from './to-audit-saves-query.util.ts';

type AuditSaveRow<TVerb extends string> = AuditLogRow & {
  readonly seen_size: number;
  readonly total_size?: number;
  readonly total_tables?: readonly string[];
  readonly verb: AuditAction | TVerb;
};

const toRuleRow = ({
  action,
  column,
  isSet,
  table,
  value,
  verb,
}: AuditVerbRule) => ({
  action,
  column_name: column,
  is_set: isSet,
  table_name: table,
  value,
  verb,
});

type ToSaveArgs<TVerb extends string> = {
  readonly first: AuditSaveRow<TVerb>;
  readonly redactedByTable: ReadonlyMap<string, readonly string[]>;
  readonly rows: readonly AuditSaveRow<TVerb>[];
};

const toSave = <TVerb extends string>({
  first,
  redactedByTable,
  rows,
}: ToSaveArgs<TVerb>): AuditSave<TVerb> => ({
  actorId: first.actor_id,
  actorKind: first.actor_kind,
  at: first.at,
  cursor: toAuditSaveCursor({
    at: first.cursor_at,
    transactionId: first.transaction_id,
  }),
  entries: rows.map((row) =>
    toAuditEntry({ redacted: redactedByTable.get(row.table_name) ?? [], row }),
  ),
  isCut: first.seen_size !== rows.length,
  total:
    first.total_size === undefined || first.total_tables === undefined
      ? undefined
      : { size: first.total_size, tables: first.total_tables },
  transactionId: first.transaction_id,
  verb: first.verb,
});

export const readAuditSaves = async <const TVerb extends string = AuditAction>({
  before,
  filters = {},
  limit = AUDIT_PAGE_SIZE,
  maxEntries,
  order = 'newest',
  redact = {},
  schema,
  tableOrder = [],
  tx,
  verbs = [],
  withTotals = false,
}: ReadAuditSavesArgs<TVerb>): Promise<AuditSavesPage<TVerb>> => {
  assertWholeNumber({
    max: Number.MAX_SAFE_INTEGER - 1,
    name: 'limit',
    value: limit,
  });

  if (maxEntries !== undefined) {
    assertWholeNumber({ name: 'maxEntries', value: maxEntries });
  }

  const cursor =
    before === undefined ? undefined : parseAuditSaveCursor(before);

  const { rows } = await runQuery<AuditSaveRow<TVerb>>({
    text: toAuditSavesQuery({
      hasTargets: filters.targets !== undefined,
      hasTotals: withTotals,
      isOldestFirst: order === 'oldest',
      schema,
    }),
    tx,
    values: [
      ...toAuditFilterValues(filters),
      cursor?.at,
      cursor?.transactionId,
      limit + 1,
      tableOrder,
      JSON.stringify(filters.columns ?? {}),
      JSON.stringify(verbs.map((rule) => toRuleRow(rule))),
      JSON.stringify(redact),
      filters.verb,
      maxEntries,
      ...toAuditTargetValues(filters),
    ],
  });

  const redactedByTable = new Map(Object.entries(redact));
  const saves = Map.groupBy(
    rows,
    ({ cursor_at, transaction_id }) => `${cursor_at} ${transaction_id}`,
  )
    .values()
    .toArray()
    .flatMap((own) =>
      own
        .slice(0, 1)
        .map((first) => toSave({ first, redactedByTable, rows: own })),
    );
  const page = saves.slice(0, limit);

  return {
    nextCursor: saves[limit] === undefined ? undefined : page.at(-1)?.cursor,
    saves: page,
  };
};
