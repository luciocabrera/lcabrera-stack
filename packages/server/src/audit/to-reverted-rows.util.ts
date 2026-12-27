/**
 * Folds the chosen entries, oldest first, into one item per row: what the row was before
 * the first of them and whether it existed then and after the last. A row that was deleted
 * and written again under the same key is one row, and an update that changes the key is
 * followed to the new one.
 */

import type {
  AuditChange,
  AuditEntry,
  AuditRowKey,
  AuditRowValues,
} from './audit.types.ts';

export type RevertedRow = {
  /** The values before the first entry: all of them if the row was deleted, else the changed ones. */
  readonly before: AuditRowValues;
  readonly didExist: boolean;
  readonly doesExist: boolean;
  readonly lastEntryId: string;
  readonly redacted: readonly string[];
  readonly rowKey: AuditRowKey;
  readonly table: string;
};

const toOldKey = ({ action, changes, rowKey }: AuditEntry) => {
  const changed = changes.filter(
    ({ column }) => action === 'update' && Object.hasOwn(rowKey, column),
  );

  return {
    ...rowKey,
    ...Object.fromEntries(
      changed.map(({ before, column }) => [column, before]),
    ),
  };
};

type ToRowIdArgs = {
  readonly rowKey: AuditRowValues;
  readonly table: string;
};

const toRowId = ({ rowKey, table }: ToRowIdArgs) =>
  JSON.stringify([table, rowKey]);

const toBefore = (changes: readonly AuditChange[]) =>
  Object.fromEntries(
    changes
      .filter(({ before }) => before !== undefined)
      .map(({ before, column }) => [column, before]),
  );

type AddEntryArgs = {
  readonly changes: readonly AuditChange[];
  readonly entry: AuditEntry;
  readonly row: RevertedRow | undefined;
};

const addEntry = ({ changes, entry, row }: AddEntryArgs): RevertedRow => ({
  before: { ...toBefore(changes), ...row?.before },
  didExist: row?.didExist ?? entry.action !== 'insert',
  doesExist: entry.action !== 'delete',
  lastEntryId: entry.id,
  redacted: [
    ...new Set([
      ...(row?.redacted ?? []),
      ...changes
        .filter(({ isRedacted }) => isRedacted)
        .map(({ column }) => column),
    ]),
  ],
  rowKey: entry.rowKey,
  table: entry.table,
});

type ToRevertedRowsArgs = {
  readonly entries: readonly AuditEntry[];
  readonly isIgnored: (cell: {
    readonly column: string;
    readonly table: string;
  }) => boolean;
};

export const toRevertedRows = ({ entries, isIgnored }: ToRevertedRowsArgs) => {
  const rows = new Map<string, RevertedRow>();

  for (const entry of entries) {
    const { table } = entry;
    const oldId = toRowId({ rowKey: toOldKey(entry), table });
    const row = rows.get(oldId);
    const changes = entry.changes.filter(
      ({ column }) => !isIgnored({ column, table }),
    );

    rows.delete(oldId);
    rows.set(toRowId(entry), addEntry({ changes, entry, row }));
  }

  return rows
    .values()
    .filter(({ didExist, doesExist }) => didExist || doesExist)
    .toArray();
};
