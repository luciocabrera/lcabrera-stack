import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { countTemporaryPasswordFailure } from './count-temporary-password-failure.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const target = { id: 3, schema: 'app', table: 'temporary_passwords' };

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [{ failed_attempts: 2 }] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('countTemporaryPasswordFailure', () => {
  it('adds one wrong try in a single update that stops at five', async () => {
    await expect(countTemporaryPasswordFailure(target)).resolves.toBe(2);
    expect(query.mock.calls).toEqual([
      [
        'UPDATE "app"."temporary_passwords" SET "failed_attempts" = "failed_attempts" + 1 WHERE "id" = $1 AND "used_at" IS NULL AND "expires_at" > statement_timestamp() AND "failed_attempts" < 5 RETURNING "failed_attempts"',
        [3],
      ],
    ]);
  });

  it('answers undefined when the password is used, expired or already at five', async () => {
    query.mockResolvedValue({ rows: [] });

    await expect(
      countTemporaryPasswordFailure(target),
    ).resolves.toBeUndefined();
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi.fn().mockResolvedValue({ rows: [] });

    await countTemporaryPasswordFailure({
      ...target,
      tx: { query: txQuery } as unknown as TransactionClient,
    });

    expect(txQuery).toHaveBeenCalledOnce();
    expect(query).not.toHaveBeenCalled();
  });

  it('refuses an unsafe table name before it reaches the database', async () => {
    await expect(
      countTemporaryPasswordFailure({ ...target, table: 'Passwords' }),
    ).rejects.toThrow('Unsafe identifier');
    expect(query).not.toHaveBeenCalled();
  });
});
