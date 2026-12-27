import type { ExecutorOptions } from '../db/db.types.ts';
import type { AUDIT_ACTIONS } from './audit.constants.ts';

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export type AuditChange = {
  /** `undefined` on a delete and when redacted; `null` when the column was empty. */
  readonly after: unknown;
  /** `undefined` on an insert and when redacted; `null` when the column was empty. */
  readonly before: unknown;
  readonly column: string;
  readonly isRedacted: boolean;
};

export type AuditEntry = {
  readonly action: AuditAction;
  readonly actorId: null | string;
  readonly actorKind: string;
  /** The start of the transaction, the same for every entry in it. */
  readonly at: Date;
  readonly changes: readonly AuditChange[];
  readonly id: string;
  readonly rowKey: AuditRowKey;
  readonly table: string;
  readonly transactionId: string;
};

export type AuditFilters = {
  readonly actions?: readonly AuditAction[];
  readonly actorId?: string;
  readonly actorKinds?: readonly string[];
  readonly entryId?: string;
  /** Inclusive. */
  readonly from?: Date;
  readonly tables?: readonly string[];
  /** Entries that match any one of these. */
  readonly targets?: readonly AuditTarget[];
  /** Exclusive. */
  readonly to?: Date;
  readonly transactionId?: string;
};

export type AuditKeyValue = boolean | number | string;

export type AuditPage = {
  readonly entries: readonly AuditEntry[];
  /** `undefined` on the last page. */
  readonly nextCursor: string | undefined;
};

export type AuditRowKey = Readonly<Record<string, AuditKeyValue>>;

export type AuditTarget = {
  /** Rows of `table` whose logged `column` ever held `value`. Not together with `rowKey`. */
  readonly parent?: { readonly column: string; readonly value: AuditKeyValue };
  /** Key columns the entry must match; some of a composite key is enough. */
  readonly rowKey?: AuditRowKey;
  readonly table: string;
};

export type ReadAuditLogArgs = ExecutorOptions & {
  /** The `nextCursor` of the page before this one. */
  readonly before?: string;
  readonly filters?: AuditFilters;
  /** 50 by default; no limit by default when `filters` names a transaction. */
  readonly limit?: number;
  /** The columns each table's trigger redacts. */
  readonly redact?: RedactedColumns;
  readonly schema: string;
};

export type RedactedColumns = Readonly<Record<string, readonly string[]>>;
