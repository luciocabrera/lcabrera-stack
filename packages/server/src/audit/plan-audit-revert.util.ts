import type { TransactionClient } from '../db/db.types.ts';
import type {
  AuditRevertPlan,
  AuditRevertRefusal,
  AuditRevertStep,
  PlanAuditRevertArgs,
} from './audit.types.ts';
import type { TableColumns } from './read-table-columns.util.ts';
import type { RevertedRow } from './to-reverted-rows.util.ts';

import { AUDIT_COLUMNS } from './audit.constants.ts';
import { readAuditLog } from './read-audit-log.util.ts';
import { readCurrentRow } from './read-current-row.util.ts';
import { readLaterEntries } from './read-later-entries.util.ts';
import { readTableColumns } from './read-table-columns.util.ts';
import { toRevertStep } from './to-revert-step.util.ts';
import { toRevertedRows } from './to-reverted-rows.util.ts';

type ColumnsOf = (args: { readonly table: string }) => TableColumns;

type FindRefusalArgs = {
  readonly columnsOf: ColumnsOf;
  readonly rows: readonly RevertedRow[];
};

const findRefusal = ({
  columnsOf,
  rows,
}: FindRefusalArgs): AuditRevertRefusal | undefined => {
  for (const { before, didExist, redacted, rowKey, table } of rows) {
    if (didExist && redacted[0] !== undefined) {
      return { columns: redacted, reason: 'redacted', rowKey, table };
    }

    const { all } = columnsOf({ table });
    const needed = new Set([...Object.keys(rowKey), ...Object.keys(before)]);
    const columns = [...needed].filter((column) => !all.has(column));

    if (columns[0] !== undefined) {
      return { columns, reason: 'column-missing', rowKey, table };
    }
  }

  return undefined;
};

type PlanStepsArgs = FindRefusalArgs & {
  readonly schema: string;
  readonly skippedTables: readonly string[];
  readonly tx: TransactionClient;
};

const planSteps = async ({
  columnsOf,
  rows,
  schema,
  skippedTables,
  tx,
}: PlanStepsArgs): Promise<AuditRevertPlan> => {
  const steps: AuditRevertStep[] = [];
  const currentRows = [];

  for (const { rowKey, table } of rows) {
    currentRows.push(
      await readCurrentRow({
        hasTenant: columnsOf({ table }).all.has('tenant_id'),
        rowKey,
        schema,
        table,
        tx,
      }),
    );
  }

  const laterOf = await readLaterEntries({ rows, schema, tx });

  for (const [index, row] of rows.entries()) {
    const result = toRevertStep({
      current: currentRows[index],
      later: laterOf(row),
      row,
    });

    if ('refusal' in result) {
      return { ok: false, refusal: result.refusal };
    }

    if (result.step !== undefined) {
      steps.push(result.step);
    }
  }

  return steps.length === 0
    ? { ok: false, refusal: { reason: 'nothing-to-revert' } }
    : { ok: true, skippedTables, steps };
};

export const planAuditRevert = async ({
  entryId,
  schema,
  skipTables = [],
  tables,
  transactionId,
  tx,
}: PlanAuditRevertArgs): Promise<AuditRevertPlan> => {
  if ((entryId === undefined) === (transactionId === undefined)) {
    throw new RangeError('Pass entryId or transactionId, and not both.');
  }

  const { entries } = await readAuditLog({
    filters: { entryId, transactionId },
    redact: Object.fromEntries(
      Object.entries(tables).map(([table, { redact = [] }]) => [table, redact]),
    ),
    schema,
    tx,
  });

  if (entries.length === 0) {
    return { ok: false, refusal: { reason: 'not-found' } };
  }

  const found = [...new Set(entries.map(({ table }) => table))];
  const skippedTables = found.filter((table) => skipTables.includes(table));
  const planned = found.filter((table) => !skipTables.includes(table));
  const refused = planned.filter((table) => !Object.hasOwn(tables, table));

  if (refused[0] !== undefined) {
    return {
      ok: false,
      refusal: { reason: 'table-not-allowed', tables: refused },
    };
  }

  const columnsOf = await readTableColumns({ schema, tables: planned, tx });
  const rows = toRevertedRows({
    entries: entries
      .filter(({ table }) => planned.includes(table))
      .toReversed(),
    isIgnored: ({ column, table }) =>
      AUDIT_COLUMNS.includes(column) ||
      columnsOf({ table }).generated.has(column) ||
      (tables[table]?.ignore ?? []).includes(column),
  }).toReversed();
  const refusal = findRefusal({ columnsOf, rows });

  return refusal === undefined
    ? planSteps({ columnsOf, rows, schema, skippedTables, tx })
    : { ok: false, refusal };
};
