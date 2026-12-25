/**
 * The whole login against a real Postgres and the real check queue: the lock, the
 * session row and the counts each limit keeps are claims a mocked client reports green
 * on whether or not they hold. Gated on SERVER_TEST_DATABASE_URL like the other suites.
 */

import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { RateLimitCheck } from '../rate-limit/rate-limit.types.ts';
import type { LoginUser } from './sessions.types.ts';

import { hashSecret } from '../crypto/hash-secret.util.ts';
import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import { createRateLimiter } from '../rate-limit/create-rate-limiter.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { findSession } from './find-session.util.ts';
import { startLoginSession } from './start-login-session.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

const SECRET = 'correct horse battery staple';
const EXPIRED_TOKEN = 'expired-session-token';
const WAITING_CHECKS = 34;
const WINDOWS_MS = [60_000, 120_000] as const;

const sessions = { schema: 'login', table: 'sessions' };

const migration = () => `
CREATE SCHEMA login;
CREATE TABLE login.people (
  id integer PRIMARY KEY,
  email text NOT NULL UNIQUE,
  secret_hash text
);
CREATE TABLE login.sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES login.people (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  scope text CHECK (scope <> '')
);`;

const readUser = async (email: string) => {
  const { rows } = await getPool().query<LoginUser>(
    'SELECT id, secret_hash AS "secretHash" FROM login.people WHERE email = $1',
    [email],
  );

  return rows[0];
};

const lockUser = async ({
  tx,
  user,
}: {
  readonly tx: TransactionClient;
  readonly user: LoginUser;
}) => {
  const { rowCount } = await tx.query(
    'SELECT 1 FROM login.people WHERE id = $1 AND secret_hash = $2 FOR UPDATE',
    [user.id, user.secretHash],
  );

  return rowCount === 1;
};

const changeSecret = () =>
  getPool().query('UPDATE login.people SET secret_hash = $1 WHERE id = 1', [
    hashSecret({ secret: 'changed meanwhile' }),
  ]);

const fillCheckQueue = (secretHash: null | string) =>
  Array.from({ length: WAITING_CHECKS }, () =>
    isLoginSecretValid({ secret: SECRET, secretHash }),
  );

const readHashes = async () => {
  const { rows } = await getPool().query<{ readonly token_hash: string }>(
    'SELECT token_hash FROM login.sessions',
  );

  return rows.map((row) => row.token_hash);
};

const toChecks = () =>
  WINDOWS_MS.map((windowMs, index) => ({
    key: `limited-${String(index)}`,
    limiter: createRateLimiter({ limit: 1, now: () => 0, windowMs }),
  }));

const readFree = (checks: readonly RateLimitCheck[]) =>
  Promise.all(
    checks.map(async ({ key, limiter }) => {
      const result = await limiter({ key });
      await result.giveBack();

      return result.isAllowed;
    }),
  );

type LoginCase = {
  readonly email: string;
  readonly filled?: number;
  readonly free: readonly boolean[];
  readonly lookup?: 'changing' | 'filling';
  readonly outcome: Record<string, unknown>;
  readonly rows: 'expired' | 'none' | 'started';
  readonly secret: string;
};

requireDatabaseUnderCi('login session');

describe.runIf(DATABASE_URL)('startLoginSession in Postgres', () => {
  useScratchDatabase({
    migration,
    name: `server_login_session_${SUFFIX}`,
    owner: `login_session_owner_${SUFFIX}`,
    roles: [],
  });

  beforeEach(async () => {
    await getPool().query('TRUNCATE login.people CASCADE');
    await getPool().query(
      "INSERT INTO login.people (id, email, secret_hash) VALUES (1, 'ada@example.org', $1)",
      [hashSecret({ secret: SECRET })],
    );
    await getPool().query(
      "INSERT INTO login.sessions (token_hash, user_id, expires_at) VALUES ($1, 1, now() - interval '1 second')",
      [toTokenHash(EXPIRED_TOKEN)],
    );
  });

  it.each<LoginCase>([
    {
      email: 'ada@example.org',
      free: [true, true],
      outcome: { status: 'started' },
      rows: 'started',
      secret: SECRET,
    },
    {
      email: 'ada@example.org',
      free: [false, false],
      outcome: { status: 'refused' },
      rows: 'expired',
      secret: 'wrong',
    },
    {
      email: 'nobody@example.org',
      free: [false, false],
      outcome: { status: 'refused' },
      rows: 'expired',
      secret: SECRET,
    },
    {
      email: 'ada@example.org',
      free: [false, false],
      lookup: 'changing',
      outcome: { status: 'refused' },
      rows: 'none',
      secret: SECRET,
    },
    {
      email: 'ada@example.org',
      free: [true, true],
      lookup: 'filling',
      outcome: { status: 'busy' },
      rows: 'expired',
      secret: SECRET,
    },
    {
      email: 'ada@example.org',
      filled: 0,
      free: [false, true],
      outcome: { retryAfterSeconds: 60, status: 'limited' },
      rows: 'expired',
      secret: SECRET,
    },
    {
      email: 'ada@example.org',
      filled: 1,
      free: [true, false],
      outcome: { retryAfterSeconds: 120, status: 'limited' },
      rows: 'expired',
      secret: SECRET,
    },
  ])(
    'answers $outcome for $email, lookup $lookup and limit $filled used up',
    async ({ email, filled, free, lookup, outcome, rows, secret }) => {
      const limits = toChecks();
      const queued: Promise<boolean>[] = [];
      const filledCheck = filled === undefined ? undefined : limits[filled];
      await filledCheck?.limiter({ key: filledCheck.key });

      const result = await startLoginSession({
        findUser: async () => {
          const user = await readUser(email);
          if (lookup === 'changing') {
            await changeSecret();
          } else if (lookup === 'filling') {
            queued.push(...fillCheckQueue(user?.secretHash ?? null));
          }

          return user;
        },
        lifetimeSeconds: 3600,
        limits,
        lockUser,
        secret,
        ...sessions,
      });
      await Promise.all(queued);

      expect(result).toMatchObject(outcome);
      expect(await readFree(limits)).toEqual(free);
      const hashes = {
        expired: [toTokenHash(EXPIRED_TOKEN)],
        none: [],
        started: [result.status === 'started' ? toTokenHash(result.token) : ''],
      };
      expect(await readHashes()).toEqual(hashes[rows]);
    },
  );

  it('starts a session findSession answers, with the scope it was given', async () => {
    const result = await startLoginSession({
      findUser: () => readUser('ada@example.org'),
      lifetimeSeconds: 3600,
      limits: toChecks(),
      lockUser,
      scope: 'password',
      secret: SECRET,
      ...sessions,
    });
    const token = result.status === 'started' ? result.token : undefined;

    expect(result).toMatchObject({
      status: 'started',
      user: { id: 1, secretHash: expect.any(String) },
    });
    await expect(findSession({ ...sessions, token })).resolves.toMatchObject({
      scope: 'password',
      userId: 1,
    });
  });
});
