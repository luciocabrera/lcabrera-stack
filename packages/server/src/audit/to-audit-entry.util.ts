import type {
  AuditAction,
  AuditChange,
  AuditEntry,
  AuditRowKey,
} from './audit.types.ts';

import { parseLoggedJson } from './parse-logged-json.util.ts';

export type AuditLogRow = {
  readonly action: AuditAction;
  readonly actor_id: null | string;
  readonly actor_kind: string;
  readonly at: Date;
  readonly changes: string;
  readonly cursor_at: string;
  readonly id: string;
  readonly row_key: string;
  readonly table_name: string;
  readonly transaction_id: string;
};

type ToValuesArgs = {
  readonly action: AuditAction;
  readonly logged: unknown;
};

const toValues = ({ action, logged }: ToValuesArgs) => {
  if (action === 'insert') {
    return { after: logged, before: undefined };
  }

  if (action === 'delete') {
    return { after: undefined, before: logged };
  }

  const [before, after] = logged as readonly unknown[];

  return { after, before };
};

type ToChangeArgs = ToValuesArgs & {
  readonly column: string;
  readonly redacted: readonly string[];
};

const toChange = ({
  action,
  column,
  logged,
  redacted,
}: ToChangeArgs): AuditChange => {
  const isRedacted =
    redacted.includes(column) || (action === 'update' && logged === null);

  return isRedacted
    ? { after: undefined, before: undefined, column, isRedacted }
    : { ...toValues({ action, logged }), column, isRedacted };
};

type ToAuditEntryArgs = {
  readonly redacted: readonly string[];
  readonly row: AuditLogRow;
};

export const toAuditEntry = ({
  redacted,
  row,
}: ToAuditEntryArgs): AuditEntry => {
  const { action } = row;
  const changes = parseLoggedJson(row.changes) as Readonly<
    Record<string, unknown>
  >;

  return {
    action,
    actorId: row.actor_id,
    actorKind: row.actor_kind,
    at: row.at,
    changes: Object.entries(changes).map(([column, logged]) =>
      toChange({ action, column, logged, redacted }),
    ),
    id: row.id,
    rowKey: parseLoggedJson(row.row_key) as AuditRowKey,
    table: row.table_name,
    transactionId: row.transaction_id,
  };
};
