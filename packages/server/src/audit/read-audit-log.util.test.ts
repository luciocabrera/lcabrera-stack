import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { getPool } from '../db/get-pool.util.ts';
import { parseAuditCursor } from './audit-cursor.util.ts';
import { readAuditLog } from './read-audit-log.util.ts';
import { toAuditLogQuery } from './to-audit-log-query.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();

const toRow = (position: number) => ({
  action: 'insert',
  actor_id: null,
  actor_kind: 'system',
  at: new Date('2031-01-01T00:00:00Z'),
  changes: '{"pin": null}',
  cursor_at: '2031-01-01T00:00:00.000001Z',
  id: `0198c0de-0000-7000-8000-00000000000${String(position)}`,
  row_key: `{"id": ${String(position)}}`,
  table_name: 'orders',
  transaction_id: '7',
});

const readValues = () => query.mock.calls[0]?.[1] as readonly unknown[];

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('readAuditLog', () => {
  it('asks for one row more than a page, with no filter', async () => {
    await expect(readAuditLog({ schema: 'shop' })).resolves.toEqual({
      entries: [],
      nextCursor: undefined,
    });
    expect(query).toHaveBeenCalledExactlyOnceWith(
      toAuditLogQuery({ hasTargets: false, schema: 'shop' }),
      [...Array.from({ length: 11 }, () => undefined), 51],
    );
  });

  it('puts each filter in its own place', async () => {
    const from = new Date('2031-01-01T00:00:00Z');
    const to = new Date('2031-01-02T00:00:00Z');

    await readAuditLog({
      filters: {
        actions: ['delete'],
        actorId: 'person',
        actorKinds: ['user'],
        entryId: 'entry',
        from,
        tables: ['orders'],
        targets: [{ rowKey: { id: 1 }, table: 'orders' }],
        to,
        transactionId: '7',
      },
      schema: 'shop',
    });

    expect(query.mock.calls[0]?.[0]).toBe(
      toAuditLogQuery({ hasTargets: true, schema: 'shop' }),
    );
    expect(readValues()).toEqual([
      'entry',
      'person',
      ['user'],
      ['delete'],
      from,
      to,
      '7',
      ['orders'],
      undefined,
      undefined,
      undefined,
      undefined,
      '[{"row_key":{"id":1},"table_name":"orders"}]',
      ['orders'],
    ]);
  });

  it('limits a transaction when asked to', async () => {
    await readAuditLog({
      filters: { transactionId: '7' },
      limit: 5,
      schema: 'shop',
    });

    expect(readValues().at(-1)).toBe(6);
  });

  it('answers a cursor only when there is a next page, and reads on from it', async () => {
    query.mockResolvedValue({ rows: [toRow(2), toRow(1)] });

    const whole = await readAuditLog({ limit: 2, schema: 'shop' });
    const { entries, nextCursor } = await readAuditLog({
      limit: 1,
      redact: { orders: ['pin'] },
      schema: 'shop',
    });

    expect(whole.nextCursor).toBeUndefined();
    expect(whole.entries).toHaveLength(2);
    expect(whole.entries[0]?.changes[0]?.isRedacted).toBe(false);
    expect(entries).toHaveLength(1);
    expect(entries[0]?.changes[0]?.isRedacted).toBe(true);
    expect(parseAuditCursor(String(nextCursor))).toEqual({
      at: '2031-01-01T00:00:00.000001Z',
      id: '0198c0de-0000-7000-8000-000000000002',
      transactionId: '7',
    });

    query.mockClear();
    await readAuditLog({ before: nextCursor, schema: 'shop' });

    expect(readValues().slice(8, 11)).toEqual([
      '2031-01-01T00:00:00.000001Z',
      '7',
      '0198c0de-0000-7000-8000-000000000002',
    ]);
  });

  it.each([0, 1.5, Number.MAX_SAFE_INTEGER])(
    'refuses a limit of %d without asking the database',
    async (limit) => {
      await expect(readAuditLog({ limit, schema: 'shop' })).rejects.toThrow(
        'limit must be a whole number',
      );
      expect(query).not.toHaveBeenCalled();
    },
  );

  it('refuses an unsafe schema name', async () => {
    await expect(readAuditLog({ schema: 'a"; --' })).rejects.toThrow(
      'Unsafe identifier',
    );
  });
});
