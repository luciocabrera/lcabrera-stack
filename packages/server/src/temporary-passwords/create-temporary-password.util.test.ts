import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { isSecretHashValid } from '../crypto/is-secret-hash-valid.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { createTemporaryPassword } from './create-temporary-password.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const expiresAt = new Date('2031-01-01T00:00:00Z');
const issue = {
  purpose: 'first',
  schema: 'app',
  table: 'temporary_passwords',
  userId: 7,
} as const;

const readCall = () => {
  const [text, values] = query.mock.calls[0] as [string, readonly unknown[]];

  return { text, values };
};

beforeEach(() => {
  query
    .mockReset()
    .mockResolvedValue({ rows: [{ expires_at: expiresAt, id: 3 }] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('createTemporaryPassword', () => {
  it('stores only the hash of a new password, ending 48 hours on by the database clock', async () => {
    const created = await createTemporaryPassword(issue);
    const { text, values } = readCall();

    expect(created).toEqual({
      expiresAt,
      id: 3,
      password: expect.stringMatching(/^[a-z]+-[a-z]+-\d{4}$/),
    });
    expect(query).toHaveBeenCalledOnce();
    expect(text).toBe(
      'INSERT INTO "app"."temporary_passwords" ("user_id", "purpose", "secret_hash", "expires_at") VALUES ($1, $2, $3, statement_timestamp() + make_interval(secs => $4)) RETURNING "id", "expires_at"',
    );
    expect(values).toEqual([7, 'first', expect.any(String), 172_800]);
    expect(values).not.toContain(created.password);
    expect(
      isSecretHashValid({
        secret: created.password,
        secretHash: String(values[2]),
      }),
    ).toBe(true);
  });

  it('passes the purpose, the lifetime and the password shape through', async () => {
    const created = await createTemporaryPassword({
      ...issue,
      digits: 2,
      lifetimeSeconds: 600,
      purpose: 'reset',
      words: ['north'],
    });

    expect(created.password).toMatch(/^north-north-\d{2}$/);
    expect(readCall().values).toEqual([7, 'reset', expect.any(String), 600]);
  });

  it('makes a new password every time', async () => {
    const first = await createTemporaryPassword(issue);
    const second = await createTemporaryPassword(issue);

    expect(first.password).not.toBe(second.password);
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi
      .fn()
      .mockResolvedValue({ rows: [{ expires_at: expiresAt, id: 3 }] });

    await createTemporaryPassword({
      ...issue,
      tx: { query: txQuery } as unknown as TransactionClient,
    });

    expect(txQuery.mock.calls).toEqual([
      [expect.stringMatching(/^INSERT INTO /), expect.any(Array)],
    ]);
    expect(query).not.toHaveBeenCalled();
  });

  it.each([0, -60, 1.5, Number.NaN])(
    'refuses a lifetime of %s seconds before it reaches the database',
    async (lifetimeSeconds) => {
      const creating = createTemporaryPassword({ ...issue, lifetimeSeconds });

      await expect(creating).rejects.toThrow(
        new RangeError(
          `lifetimeSeconds must be a whole number from 1 to ${String(Number.MAX_SAFE_INTEGER)}.`,
        ),
      );
      expect(query).not.toHaveBeenCalled();
    },
  );

  it('refuses an unsafe table name before it reaches the database', async () => {
    await expect(
      createTemporaryPassword({ ...issue, table: 'Passwords' }),
    ).rejects.toThrow('Unsafe identifier');
    expect(query).not.toHaveBeenCalled();
  });

  it('gives out no password when the database stored no row', async () => {
    query.mockResolvedValue({ rows: [] });

    const creating = createTemporaryPassword(issue);

    await expect(creating).rejects.toThrow(PersistenceError);
    await expect(creating).rejects.toThrow(
      'The database did not store the temporary password.',
    );
    await expect(creating).rejects.toMatchObject({ fields: {} });
  });
});
