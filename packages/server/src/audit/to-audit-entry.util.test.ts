import { describe, expect, it } from 'vite-plus/test';

import type { AuditAction } from './audit.types.ts';

import { toAuditEntry } from './to-audit-entry.util.ts';

type ToChangesArgs = {
  readonly action: AuditAction;
  readonly changes: string;
  readonly redacted?: readonly string[];
};

const toChanges = ({ action, changes, redacted = [] }: ToChangesArgs) =>
  toAuditEntry({
    redacted,
    row: {
      action,
      actor_id: null,
      actor_kind: 'system',
      at: new Date(0),
      changes,
      cursor_at: '',
      id: 'entry',
      row_key: '{"id": 1}',
      table_name: 'orders',
      transaction_id: '7',
    },
  }).changes;

describe('toAuditEntry', () => {
  it.each<
    ToChangesArgs & { readonly after: unknown; readonly before: unknown }
  >([
    {
      action: 'insert',
      after: 'a',
      before: undefined,
      changes: '{"note":"a"}',
    },
    {
      action: 'insert',
      after: null,
      before: undefined,
      changes: '{"note":null}',
    },
    {
      action: 'delete',
      after: undefined,
      before: 'ab',
      changes: '{"note":"ab"}',
    },
    {
      action: 'update',
      after: null,
      before: 'a',
      changes: '{"note":["a",null]}',
    },
  ])('reads $changes of an $action', ({ action, after, before, changes }) => {
    expect(toChanges({ action, changes })).toEqual([
      { after, before, column: 'note', isRedacted: false },
    ]);
  });

  it.each<ToChangesArgs>([
    { action: 'update', changes: '{"note":null}' },
    { action: 'insert', changes: '{"note":null}', redacted: ['note'] },
    { action: 'update', changes: '{"note":["a","b"]}', redacted: ['note'] },
  ])(
    'keeps no value of a redacted column in $changes of an $action',
    (args) => {
      expect(toChanges(args)).toEqual([
        {
          after: undefined,
          before: undefined,
          column: 'note',
          isRedacted: true,
        },
      ]);
    },
  );
});
