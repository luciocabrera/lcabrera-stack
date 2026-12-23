import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { consumeTemporaryPassword } from './consume-temporary-password.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const txQuery = vi.fn();
const tx = { query: txQuery } as unknown as TransactionClient;
const consuming = { id: 3, schema: 'app', table: 'temporary_passwords', tx };

beforeEach(() => {
  txQuery.mockReset().mockResolvedValue({ rows: [{ id: 3 }] });
});

describe('consumeTemporaryPassword', () => {
  it('uses the password up in a single update that needs it unused, unexpired and under five wrong tries', async () => {
    await expect(consumeTemporaryPassword(consuming)).resolves.toBe(true);
    expect(txQuery.mock.calls).toEqual([
      [
        'UPDATE "app"."temporary_passwords" SET "used_at" = statement_timestamp() WHERE "id" = $1 AND "used_at" IS NULL AND "expires_at" > statement_timestamp() AND "failed_attempts" < 5 RETURNING "id"',
        [3],
      ],
    ]);
  });

  it('answers false when no row could be used up', async () => {
    txQuery.mockResolvedValue({ rows: [] });

    await expect(consumeTemporaryPassword(consuming)).resolves.toBe(false);
  });

  it('runs on the pool when no tx is passed', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [] });
    vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);

    await consumeTemporaryPassword({ ...consuming, tx: undefined });

    expect(query).toHaveBeenCalledOnce();
    expect(txQuery).not.toHaveBeenCalled();
  });

  it('refuses an unsafe schema name before it reaches the database', async () => {
    await expect(
      consumeTemporaryPassword({ ...consuming, schema: 'app"' }),
    ).rejects.toThrow('Unsafe identifier');
    expect(txQuery).not.toHaveBeenCalled();
  });
});
