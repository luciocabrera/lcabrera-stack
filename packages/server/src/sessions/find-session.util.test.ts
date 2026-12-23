import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { findSession } from './find-session.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const ABSENT_COOKIE = null;
const token = 'a'.repeat(43);
const target = { schema: 'app', table: 'sessions' };

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('findSession', () => {
  it.each([
    { scope: 'password', tenantId: '0198c0de-0000-7000-8000-0000000000aa' },
    { scope: null, tenantId: null },
  ])(
    'looks the hash up in one read and answers the session with scope $scope',
    async ({ scope, tenantId }) => {
      const expiresAt = new Date('2031-01-01T00:00:00Z');
      query.mockResolvedValue({
        rows: [
          { expires_at: expiresAt, scope, tenant_id: tenantId, user_id: 7 },
        ],
      });

      await expect(findSession({ ...target, token })).resolves.toEqual({
        expiresAt,
        scope,
        tenantId,
        userId: 7,
      });
      expect(query.mock.calls).toEqual([
        [
          'SELECT "user_id", "expires_at", to_jsonb("session".*) ->> \'scope\' AS "scope", to_jsonb("session".*) ->> \'tenant_id\' AS "tenant_id" FROM "app"."sessions" AS "session" WHERE "token_hash" = $1 AND "expires_at" > statement_timestamp()',
          [toTokenHash(token)],
        ],
      ]);
    },
  );

  it('answers undefined when the database has no such session', async () => {
    await expect(findSession({ ...target, token })).resolves.toBeUndefined();
  });

  it.each([undefined, ABSENT_COOKIE, '', 'not-a-token'])(
    'answers undefined for %s without asking the database',
    async (malformed) => {
      await expect(
        findSession({ ...target, token: malformed }),
      ).resolves.toBeUndefined();
      expect(query).not.toHaveBeenCalled();
    },
  );

  it('throws a database error, which is not the same as not logged in', async () => {
    query.mockRejectedValue(new Error('connection refused'));

    await expect(findSession({ ...target, token })).rejects.toThrow(
      PersistenceError,
    );
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi.fn().mockResolvedValue({ rows: [] });

    await findSession({
      ...target,
      token,
      tx: { query: txQuery } as unknown as TransactionClient,
    });

    expect(txQuery).toHaveBeenCalledOnce();
    expect(query).not.toHaveBeenCalled();
  });
});
