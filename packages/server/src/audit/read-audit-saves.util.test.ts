import {
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import type { AuditAction } from './audit.types.ts';

import { answerWithNoRows } from '../testing/poolQuery.service.ts';
import { toAuditSaveCursor } from './audit-cursor.util.ts';
import { readAuditSaves } from './read-audit-saves.util.ts';
import { toAuditSavesQuery } from './to-audit-saves-query.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const AT = '2031-01-01T00:00:00.000001Z';

const query = vi.fn();

const toRow = ({ id = 1, transactionId = '7', ...rest } = {}) => ({
  action: 'insert',
  actor_id: null,
  actor_kind: 'system',
  at: new Date(AT),
  changes: '{"pin": null}',
  cursor_at: AT,
  id: `0198c0de-0000-7000-8000-00000000000${String(id)}`,
  row_key: `{"id": ${String(id)}}`,
  seen_size: 1,
  table_name: 'orders',
  transaction_id: transactionId,
  verb: 'insert',
  ...rest,
});

const readCall = () => query.mock.calls[0] as [string, readonly unknown[]];

beforeEach(() => {
  answerWithNoRows(query);
});

describe('readAuditSaves', () => {
  it('asks for one save more than a page, with nothing else', async () => {
    await expect(readAuditSaves({ schema: 'shop' })).resolves.toEqual({
      nextCursor: undefined,
      saves: [],
    });
    expect(query).toHaveBeenCalledExactlyOnceWith(
      toAuditSavesQuery({
        hasTargets: false,
        hasTotals: false,
        isOldestFirst: false,
        schema: 'shop',
      }),
      [
        ...Array.from({ length: 10 }, () => undefined),
        51,
        [],
        '{}',
        '[]',
        '{}',
        undefined,
        undefined,
      ],
    );
  });

  it('puts each option in its own place', async () => {
    const from = new Date('2031-01-01T00:00:00Z');
    const to = new Date('2031-01-02T00:00:00Z');

    await readAuditSaves({
      before: toAuditSaveCursor({ at: AT, transactionId: '42' }),
      filters: {
        actions: ['delete'],
        actorId: 'person',
        actorKinds: ['user'],
        columns: { orders: ['note'] },
        entryId: 'entry',
        from,
        tables: ['orders'],
        targets: [{ rowKey: { id: 1 }, table: 'orders' }],
        to,
        transactionId: '7',
        verb: 'pay',
      },
      limit: 5,
      maxEntries: 9,
      order: 'oldest',
      redact: { orders: ['pin'] },
      schema: 'shop',
      tableOrder: ['orders'],
      verbs: [
        {
          action: 'update',
          column: 'note',
          isSet: true,
          table: 'orders',
          value: 'x',
          verb: 'pay',
        },
      ],
      withTotals: true,
    });

    const [text, values] = readCall();

    expect(text).toBe(
      toAuditSavesQuery({
        hasTargets: true,
        hasTotals: true,
        isOldestFirst: true,
        schema: 'shop',
      }),
    );
    expect(values).toEqual([
      'entry',
      'person',
      ['user'],
      ['delete'],
      from,
      to,
      '7',
      ['orders'],
      AT,
      '42',
      6,
      ['orders'],
      '{"orders":["note"]}',
      JSON.stringify([
        {
          action: 'update',
          column_name: 'note',
          is_set: true,
          table_name: 'orders',
          value: 'x',
          verb: 'pay',
        },
      ]),
      '{"orders":["pin"]}',
      'pay',
      9,
      '[{"row_key":{"id":1},"table_name":"orders"}]',
      ['orders'],
    ]);
  });

  it('puts the entries of a transaction in one save and stops at the page', async () => {
    query.mockResolvedValue({
      rows: [
        toRow({ id: 1, transactionId: '9' }),
        toRow({ id: 2, transactionId: '9' }),
        toRow({ id: 3, transactionId: '8' }),
        toRow({ id: 4, transactionId: '7' }),
        toRow({ id: 5, transactionId: '6' }),
      ],
    });

    const { nextCursor, saves } = await readAuditSaves({
      limit: 3,
      redact: { orders: ['pin'] },
      schema: 'shop',
    });

    expect(
      saves.map(({ entries }) => entries.map(({ rowKey }) => rowKey.id)),
    ).toEqual([[1, 2], [3], [4]]);
    expect(nextCursor).toBe(toAuditSaveCursor({ at: AT, transactionId: '7' }));
    expect(saves[2]?.cursor).toBe(nextCursor);
    expect(saves[0]?.entries[0]?.changes[0]?.isRedacted).toBe(true);
  });

  it('has no next page when the saves just fill one', async () => {
    query.mockResolvedValue({ rows: [toRow()] });

    const { nextCursor, saves } = await readAuditSaves({
      limit: 1,
      schema: 'shop',
    });

    expect(nextCursor).toBeUndefined();
    expect(saves).toEqual([
      {
        actorId: null,
        actorKind: 'system',
        at: new Date(AT),
        cursor: toAuditSaveCursor({ at: AT, transactionId: '7' }),
        entries: [expect.objectContaining({ rowKey: { id: 1 } })],
        isCut: false,
        total: undefined,
        transactionId: '7',
        verb: 'insert',
      },
    ]);
    expect(saves[0]?.entries[0]?.changes[0]?.isRedacted).toBe(false);
  });

  it('keeps apart one transaction id at two times', async () => {
    query.mockResolvedValue({
      rows: [
        toRow(),
        { ...toRow({ id: 2 }), cursor_at: '2030-01-01T00:00:00.000001Z' },
      ],
    });

    const { saves } = await readAuditSaves({ schema: 'shop' });

    expect(saves).toHaveLength(2);
  });

  it('says when a save is cut and how much it wrote', async () => {
    query.mockResolvedValue({
      rows: [
        {
          ...toRow(),
          seen_size: 2,
          total_size: 3,
          total_tables: ['lines', 'orders'],
        },
      ],
    });

    const { saves } = await readAuditSaves({
      schema: 'shop',
      withTotals: true,
    });

    expect(saves[0]).toMatchObject({
      isCut: true,
      total: { size: 3, tables: ['lines', 'orders'] },
    });
  });

  it.each([
    { args: { limit: 0 }, message: /^limit must be a whole number from 1/ },
    {
      args: { limit: Number.MAX_SAFE_INTEGER },
      message: /^limit must be a whole number from 1/,
    },
    {
      args: { maxEntries: 0 },
      message: /^maxEntries must be a whole number from 1/,
    },
    {
      args: { before: 'nonsense' },
      message: 'before must be a cursor from readAuditSaves.',
    },
  ])('refuses $args', async ({ args, message }) => {
    await expect(readAuditSaves({ ...args, schema: 'shop' })).rejects.toThrow(
      message,
    );
    expect(query).not.toHaveBeenCalled();
  });

  it('types the verb from the rules', async () => {
    const { saves } = await readAuditSaves({
      schema: 'shop',
      verbs: [{ table: 'orders', verb: 'pay' }],
    });

    expectTypeOf(saves)
      .items.toHaveProperty('verb')
      .toEqualTypeOf<'pay' | AuditAction>();
  });
});
