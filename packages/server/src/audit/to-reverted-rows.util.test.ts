import { describe, expect, it } from 'vite-plus/test';

import type { AuditAction, AuditChange, AuditEntry } from './audit.types.ts';

import { toRevertedRows } from './to-reverted-rows.util.ts';

const toCell = ([column, before, after]: readonly [
  string,
  unknown,
  unknown,
]): AuditChange => ({ after, before, column, isRedacted: false });

type ToEntryArgs = {
  readonly action: AuditAction;
  readonly cells?: readonly (readonly [string, unknown, unknown])[];
  readonly id: string;
  readonly redacted?: string;
  readonly rowKey?: AuditEntry['rowKey'];
  readonly table?: string;
};

const toEntry = ({
  action,
  cells = [],
  id,
  redacted,
  rowKey = { id: 1 },
  table = 'items',
}: ToEntryArgs): AuditEntry => ({
  action,
  actorId: null,
  actorKind: 'system',
  at: new Date(0),
  changes: [
    ...cells.map((cell) => toCell(cell)),
    ...(redacted === undefined
      ? []
      : [
          {
            after: undefined,
            before: undefined,
            column: redacted,
            isRedacted: true,
          },
        ]),
  ],
  id,
  rowKey,
  table,
  transactionId: '7',
});

const fold = (...entries: readonly ToEntryArgs[]) =>
  toRevertedRows({
    entries: entries.map((entry) => toEntry(entry)),
    isIgnored: ({ column, table }) => table === 'items' && column === 'hidden',
  });

describe('toRevertedRows', () => {
  it('keeps the oldest value of each column over several updates', () => {
    expect(
      fold(
        { action: 'update', cells: [['name', 'a', 'b']], id: 'e1' },
        {
          action: 'update',
          cells: [
            ['name', 'b', 'c'],
            ['stock', null, 2],
          ],
          id: 'e2',
        },
      ),
    ).toEqual([
      {
        before: { name: 'a', stock: null },
        didExist: true,
        doesExist: true,
        lastEntryId: 'e2',
        redacted: [],
        rowKey: { id: 1 },
        table: 'items',
      },
    ]);
  });

  it('knows whether the row was there before and is there after', () => {
    const rows = fold(
      { action: 'insert', cells: [['name', undefined, 'a']], id: 'e1' },
      { action: 'update', cells: [['name', 'a', 'b']], id: 'e2' },
      {
        action: 'delete',
        cells: [['name', 'z', undefined]],
        id: 'e3',
        rowKey: { id: 2 },
      },
    );

    expect(rows).toMatchObject([
      { didExist: false, doesExist: true, rowKey: { id: 1 } },
      { before: { name: 'z' }, didExist: true, doesExist: false },
    ]);
  });

  it('leaves out a row that came and went', () => {
    expect(
      fold({ action: 'insert', id: 'e1' }, { action: 'delete', id: 'e2' }),
    ).toEqual([]);
  });

  it('reads a row deleted and written again as one changed row', () => {
    expect(
      fold(
        { action: 'delete', cells: [['id', 1, undefined]], id: 'e1' },
        { action: 'insert', cells: [['id', undefined, 1]], id: 'e2' },
      ),
    ).toMatchObject([{ before: { id: 1 }, didExist: true, doesExist: true }]);
  });

  it('follows a key that changes, in the place of the last entry', () => {
    expect(
      fold(
        {
          action: 'update',
          cells: [
            ['id', 1, 2],
            ['name', 'a', 'b'],
          ],
          id: 'e1',
          rowKey: { id: 2 },
        },
        { action: 'insert', id: 'e2', rowKey: { id: 1 } },
        {
          action: 'update',
          cells: [['id', 2, 3]],
          id: 'e3',
          rowKey: { id: 3 },
        },
      ),
    ).toMatchObject([
      { didExist: false, rowKey: { id: 1 } },
      {
        before: { id: 1, name: 'a' },
        didExist: true,
        lastEntryId: 'e3',
        rowKey: { id: 3 },
      },
    ]);
  });

  it('keeps the same key in two tables apart', () => {
    expect(
      fold(
        { action: 'insert', id: 'e1' },
        { action: 'delete', id: 'e2', table: 'prices' },
      ).map(({ table }) => table),
    ).toEqual(['items', 'prices']);
  });

  it('drops the ignored columns and names each redacted one once', () => {
    expect(
      fold(
        {
          action: 'update',
          cells: [['hidden', 1, 2]],
          id: 'e1',
          redacted: 'pin',
        },
        { action: 'update', id: 'e2', redacted: 'pin' },
        { action: 'update', id: 'e3', redacted: 'hidden' },
        { action: 'update', id: 'e4', redacted: 'code' },
      ),
    ).toMatchObject([{ before: {}, redacted: ['pin', 'code'] }]);
  });
});
