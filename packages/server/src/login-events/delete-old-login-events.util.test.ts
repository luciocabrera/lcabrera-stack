import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { deleteOldLoginEvents } from './delete-old-login-events.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const DELETE =
  'DELETE FROM "app"."login_events" WHERE "at" < statement_timestamp() - make_interval(days => $1)';
const events = { schema: 'app', table: 'login_events' };

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rowCount: 4, rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('deleteOldLoginEvents', () => {
  it.each([
    { days: undefined, sent: 90 },
    { days: 30, sent: 30 },
  ])(
    'deletes rows older than $sent days by the database clock and answers how many',
    async ({ days, sent }) => {
      await expect(deleteOldLoginEvents({ ...events, days })).resolves.toBe(4);
      expect(query.mock.calls).toEqual([[DELETE, [sent]]]);
    },
  );

  it('answers 0 when the driver reports no row count', async () => {
    query.mockResolvedValue({ rowCount: null, rows: [] });

    await expect(deleteOldLoginEvents(events)).resolves.toBe(0);
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi.fn().mockResolvedValue({ rowCount: 0, rows: [] });

    await expect(
      deleteOldLoginEvents({
        ...events,
        tx: { query: txQuery } as unknown as TransactionClient,
      }),
    ).resolves.toBe(0);
    expect(txQuery.mock.calls).toEqual([[DELETE, [90]]]);
    expect(query).not.toHaveBeenCalled();
  });

  it.each([0, -1, 1.5, Number.NaN])(
    'refuses %s days with a RangeError before it reaches the database',
    async (days) => {
      const deleting = deleteOldLoginEvents({ ...events, days });

      await expect(deleting).rejects.toThrow(
        new RangeError(
          `days must be a whole number from 1 to ${String(Number.MAX_SAFE_INTEGER)}.`,
        ),
      );
      await expect(deleting).rejects.toBeInstanceOf(RangeError);
      expect(query).not.toHaveBeenCalled();
    },
  );

  it('throws a PersistenceError and not the driver error when the database fails', async () => {
    query.mockRejectedValue(
      Object.assign(new Error('column "at" does not exist'), { code: '42703' }),
    );

    await expect(deleteOldLoginEvents(events)).rejects.toBeInstanceOf(
      PersistenceError,
    );
  });
});
