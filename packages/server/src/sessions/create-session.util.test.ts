import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { createSession } from './create-session.util.ts';
import { isSessionToken } from './is-session-token.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const expiresAt = new Date('2031-01-01T00:00:00Z');
const session = {
  lifetimeSeconds: 3600,
  schema: 'app',
  table: 'sessions',
  userId: 7,
};

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [{ expires_at: expiresAt }] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('createSession', () => {
  it('stores the hash of the token and lets the database set the end', async () => {
    const created = await createSession(session);

    expect(created.expiresAt).toBe(expiresAt);
    expect(isSessionToken(created.token)).toBe(true);
    expect(query.mock.calls).toEqual([
      [
        'INSERT INTO "app"."sessions" ("token_hash", "user_id", "expires_at") VALUES ($1, $2, statement_timestamp() + make_interval(secs => $3)) RETURNING "expires_at"',
        [toTokenHash(created.token), 7, 3600],
      ],
    ]);
  });

  it('makes a new token every time', async () => {
    const first = await createSession(session);
    const second = await createSession(session);

    expect(first.token).not.toBe(second.token);
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi
      .fn()
      .mockResolvedValue({ rows: [{ expires_at: expiresAt }] });

    await createSession({
      ...session,
      tx: { query: txQuery } as unknown as TransactionClient,
    });

    expect(txQuery).toHaveBeenCalledOnce();
    expect(query).not.toHaveBeenCalled();
  });

  it.each([0, -60, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses a lifetime of %s seconds before it reaches the database',
    async (lifetimeSeconds) => {
      const creating = createSession({ ...session, lifetimeSeconds });

      await expect(creating).rejects.toThrow(RangeError);
      await expect(creating).rejects.toThrow('lifetimeSeconds must be');
      expect(query).not.toHaveBeenCalled();
    },
  );

  it('gives out no token when the database stored no row', async () => {
    query.mockResolvedValue({ rows: [] });

    const creating = createSession(session);

    await expect(creating).rejects.toThrow(PersistenceError);
    await expect(creating).rejects.toThrow(
      'The database did not store the session.',
    );
    await expect(creating).rejects.toMatchObject({ fields: {} });
  });
});
