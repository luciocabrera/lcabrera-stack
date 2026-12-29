import type { ExecutorOptions, TransactionClient } from '../db/db.types.ts';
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

export type AuditRevertPlan =
  | { readonly ok: false; readonly refusal: AuditRevertRefusal }
  | {
      readonly ok: true;
      /** The tables of `skipTables` that had an entry. */
      readonly skippedTables: readonly string[];
      /** In the order to run them. */
      readonly steps: readonly AuditRevertStep[];
    };

export type AuditRevertRefusal =
  | (AuditRowRefusal & {
      readonly columns: readonly string[];
      readonly reason: 'column-missing' | 'redacted';
    })
  | (AuditRowRefusal & { readonly reason: 'row-exists' | 'row-missing' })
  | { readonly reason: 'not-found' | 'nothing-to-revert' }
  | {
      readonly reason: 'table-not-allowed';
      readonly tables: readonly string[];
    };

export type AuditRevertStep =
  | (AuditRevertStepBase & {
      readonly action: 'delete';
      /** The whole row as it is now. */
      readonly current: AuditRowValues;
    })
  | (AuditRevertStepBase & {
      readonly action: 'insert';
      readonly target: AuditRowValues;
    })
  | (AuditRevertStepBase & {
      readonly action: 'update';
      /** The columns of `target`, as they are now. */
      readonly current: AuditRowValues;
      /** Only the columns whose value would change. */
      readonly target: AuditRowValues;
    });

export type AuditRevertTable = {
  /** Columns left as they are. The four audit columns and generated columns always are. */
  readonly ignore?: readonly string[];
  /** The columns the table's trigger redacts. */
  readonly redact?: readonly string[];
};

export type AuditRowKey = Readonly<Record<string, AuditKeyValue>>;

export type AuditRowValues = Readonly<Record<string, unknown>>;

export type AuditSave<TVerb extends string = AuditAction> = {
  /** Taken from the first entry, as `actorKind` is. */
  readonly actorId: null | string;
  readonly actorKind: string;
  /** The start of the transaction. */
  readonly at: Date;
  /** The place after this save, for `before`. */
  readonly cursor: string;
  /** The entries that match the filters, in the order of `tableOrder`. */
  readonly entries: readonly AuditEntry[];
  /** More entries match than `maxEntries` let through. */
  readonly isCut: boolean;
  /** Only with `withTotals`: the whole save, entries the filters left out included. */
  readonly total: AuditSaveTotal | undefined;
  readonly transactionId: string;
  /** What the first entry did: the verb of a rule, or its action. */
  readonly verb: AuditAction | TVerb;
};

export type AuditSaveFilters<TVerb extends string = AuditAction> =
  AuditFilters & {
    /** Leaves out an update that touched none of its table's columns. A table not named is not filtered. */
    readonly columns?: Readonly<Record<string, readonly string[]>>;
    /** What the save did, as its `verb` says. */
    readonly verb?: AuditAction | TVerb;
  };

export type AuditSavesPage<TVerb extends string = AuditAction> = {
  /** `undefined` on the last page. */
  readonly nextCursor: string | undefined;
  readonly saves: readonly AuditSave<TVerb>[];
};

export type AuditSaveTotal = {
  readonly size: number;
  readonly tables: readonly string[];
};

export type AuditTarget = {
  /** Rows of `table` whose logged `column` ever held `value`. Not together with `rowKey`. */
  readonly parent?: { readonly column: string; readonly value: AuditKeyValue };
  /** Key columns the entry must match; some of a composite key is enough. */
  readonly rowKey?: AuditRowKey;
  readonly table: string;
};

export type AuditVerbRule<TVerb extends string = string> = (
  | {
      /** A column the entry touched. */
      readonly column: string;
      /** Whether the column was given a value or emptied. Never true of a delete or a redacted column. */
      readonly isSet?: boolean;
      /** The value the column was given. Never matches a delete or a redacted column. */
      readonly value?: AuditKeyValue;
    }
  | {
      readonly column?: undefined;
      readonly isSet?: undefined;
      readonly value?: undefined;
    }
) & {
  /** Any action without it. */
  readonly action?: AuditAction;
  readonly table: string;
  readonly verb: TVerb;
};

export type PlanAuditRevertArgs = (
  | { readonly entryId: string; readonly transactionId?: undefined }
  | { readonly entryId?: undefined; readonly transactionId: string }
) & {
  readonly schema: string;
  /** Tables to leave out of the plan. */
  readonly skipTables?: readonly string[];
  /** The tables that may go back. */
  readonly tables: Readonly<Record<string, AuditRevertTable>>;
  /** The transaction that also writes the steps: the rows stay locked until it ends. */
  readonly tx: TransactionClient;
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

export type ReadAuditSavesArgs<TVerb extends string = AuditAction> =
  ExecutorOptions & {
    /** The `nextCursor` of the page before this one, or the `cursor` of any save. The page continues from there in `order`. */
    readonly before?: string;
    readonly filters?: AuditSaveFilters<TVerb>;
    /** How many saves; 50 by default. */
    readonly limit?: number;
    /** How many entries of one save; no limit by default. */
    readonly maxEntries?: number;
    /** Which saves come first; `newest` by default. */
    readonly order?: 'newest' | 'oldest';
    /** The columns each table's trigger redacts. */
    readonly redact?: RedactedColumns;
    readonly schema: string;
    /** A save is named after the first of these it touched. Other tables come last. */
    readonly tableOrder?: readonly string[];
    /** The first rule that fits an entry names it. */
    readonly verbs?: readonly AuditVerbRule<TVerb>[];
    /** Answers `total`. It tells of entries the filters leave out, so do not show it. */
    readonly withTotals?: boolean;
  };

export type RedactedColumns = Readonly<Record<string, readonly string[]>>;

type AuditRevertStepBase = {
  /** For an update: a later entry touched one of its columns. Otherwise: the row has a later entry. */
  readonly hasChangedSince: boolean;
  /** The key the row has now; for an insert, the key it had. */
  readonly rowKey: AuditRowKey;
  readonly table: string;
};

type AuditRowRefusal = {
  readonly rowKey: AuditRowKey;
  readonly table: string;
};
