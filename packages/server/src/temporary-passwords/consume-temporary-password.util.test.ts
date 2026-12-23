import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { consumeTemporaryPassword } from './consume-temporary-password.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const target = { id: 3, schema: 'app', table: 'temporary_passwords' };

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [{ id: 3 }] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('consumeTemporaryPassword', () => {
  it('uses the password up in a single update that needs it unused, unexpired and under five wrong tries', async () => {
    await expect(consumeTemporaryPassword(target)).resolves.toBe(true);
    expect(query.mock.calls).toEqual([
      [
        'UPDATE "app"."temporary_passwords" SET "used_at" = statement_timestamp() WHERE "id" = $1 AND "used_at" IS NULL AND "expires_at" > statement_timestamp() AND "failed_attempts" < 5 RETURNING "id"',
        [3],
      ],
    ]);
  });

  it('answers false when no row could be used up', async () => {
    query.mockResolvedValue({ rows: [] });

    await expect(consumeTemporaryPassword(target)).resolves.toBe(false);
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi.fn().mockResolvedValue({ rows: [] });

    await consumeTemporaryPassword({
      ...target,
      tx: { query: txQuery } as unknown as TransactionClient,
    });

    expect(txQuery).toHaveBeenCalledOnce();
    expect(query).not.toHaveBeenCalled();
  });

  it('refuses an unsafe schema name before it reaches the database', async () => {
    await expect(
      consumeTemporaryPassword({ ...target, schema: 'app"' }),
    ).rejects.toThrow('Unsafe identifier');
    expect(query).not.toHaveBeenCalled();
  });
});
