/**
 * The session functions against a real Postgres: expiry, transactions, id types and what
 * a row holds are claims a mocked client reports green on whether or not they hold.
 * SERVER_TEST_DATABASE_URL names any database on a scratch server, with a user that may
 * create databases. The suite creates one of its own and drops it afterwards. Unset, it
 * skips locally and fails under CI.
 */

import { Client } from 'pg';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { SessionUserId } from './sessions.types.ts';

import { closePool, getPool } from '../db/get-pool.util.ts';
import { withTenant } from '../db/with-tenant.util.ts';
import { withTransaction } from '../db/with-transaction.util.ts';
import { ForeignKeyViolationError } from '../errors/foreign-key-violation.error.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { createSession } from './create-session.util.ts';
import { deleteExpiredSessions } from './delete-expired-sessions.util.ts';
import { endSession } from './end-session.util.ts';
import { endUserSessions } from './end-user-sessions.util.ts';
import { findSession } from './find-session.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

const DATABASE_URL = process.env.SERVER_TEST_DATABASE_URL;
const IS_CI = !['', '0', 'false'].includes(process.env.CI ?? '');
const SCRATCH = `server_sessions_${String(process.pid)}_${String(Date.now())}`;
const HOUR = 3600;
const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const OTHER_TENANT = '0198c0de-0000-7000-8000-00000000000b';

const sessions = { schema: 'select', table: 'user' };
const target = '"select"."user"';

const runOnServer = async (text: string) => {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();

  try {
    await client.query(text);
  } finally {
    await client.end();
  }
};

const createTable = (userIdType: string) =>
  getPool().query(`
    CREATE TABLE ${target} (
      token_hash text PRIMARY KEY,
      user_id ${userIdType} NOT NULL REFERENCES "select".people (id) ON DELETE CASCADE,
      expires_at timestamptz NOT NULL
    );
    CREATE INDEX ON ${target} (user_id);
    CREATE INDEX ON ${target} (expires_at);
  `);

const createTables = async (userIdType: string) => {
  await getPool().query(`
    DROP SCHEMA IF EXISTS "select" CASCADE;
    CREATE SCHEMA "select";
    CREATE TABLE "select".people (id ${userIdType} PRIMARY KEY);
  `);
  await createTable(userIdType);
};

const addUsers = async (...ids: readonly SessionUserId[]) => {
  for (const id of ids) {
    await getPool().query('INSERT INTO "select".people (id) VALUES ($1)', [id]);
  }
};

const addScopeAndTenant = () =>
  getPool().query(`
    CREATE TABLE "select".tenants (id uuid PRIMARY KEY);
    INSERT INTO "select".tenants (id) VALUES ('${TENANT}'), ('${OTHER_TENANT}');
    ALTER TABLE ${target}
      ADD COLUMN scope text CHECK (scope <> ''),
      ADD COLUMN tenant_id uuid REFERENCES "select".tenants (id) ON DELETE CASCADE;
  `);

const logIn = (userId: SessionUserId) =>
  createSession({ ...sessions, lifetimeSeconds: HOUR, userId });

const logInTo = ({
  tenantId,
  userId,
}: {
  readonly tenantId: string;
  readonly userId: SessionUserId;
}) => createSession({ ...sessions, lifetimeSeconds: HOUR, tenantId, userId });

const expire = (token: string) =>
  getPool().query(
    `UPDATE ${target} SET expires_at = now() - interval '1 second' WHERE token_hash = $1`,
    [toTokenHash(token)],
  );

const readHashes = async () => {
  const { rows } = await getPool().query<{ readonly token_hash: string }>(
    `SELECT token_hash FROM ${target}`,
  );

  return new Set(rows.map((row) => row.token_hash));
};

const hashesOf = (...tokens: readonly string[]) =>
  new Set(tokens.map((token) => toTokenHash(token)));

if (!DATABASE_URL && !IS_CI) {
  process.stderr.write(
    'Skipping the Postgres session tests: SERVER_TEST_DATABASE_URL is unset.\n',
  );
}

it.runIf(IS_CI)('has a database for the session tests under CI', () => {
  expect(
    DATABASE_URL,
    'SERVER_TEST_DATABASE_URL must be set under CI',
  ).toBeTruthy();
});

describe.runIf(DATABASE_URL)('sessions in Postgres', () => {
  beforeAll(async () => {
    const url = new URL(String(DATABASE_URL));

    await runOnServer(`CREATE DATABASE ${SCRATCH}`);
    vi.stubEnv('DB_HOST', url.hostname);
    vi.stubEnv('DB_NAME', SCRATCH);
    vi.stubEnv('DB_PASSWORD', decodeURIComponent(url.password) || 'unused');
    vi.stubEnv('DB_PORT', url.port || '5432');
    vi.stubEnv('DB_USER', decodeURIComponent(url.username));
  });

  afterAll(async () => {
    await closePool();
    vi.unstubAllEnvs();
    await runOnServer(`DROP DATABASE IF EXISTS ${SCRATCH} WITH (FORCE)`);
  });

  beforeEach(async () => {
    await createTables('integer');
    await addUsers(1, 2);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { columns: 'neither column', prepare: async () => {} },
    { columns: 'a scope and a tenant column', prepare: addScopeAndTenant },
  ])(
    'finds the session it created, with no scope and no tenant, in a table with $columns',
    async ({ prepare }) => {
      await prepare();
      const { expiresAt, token } = await logIn(1);

      await expect(findSession({ ...sessions, token })).resolves.toEqual({
        expiresAt,
        scope: null,
        tenantId: null,
        userId: 1,
      });
    },
  );

  it('refuses a scope or a tenant the table has no column for, rather than drop it', async () => {
    const results = await Promise.allSettled([
      createSession({
        ...sessions,
        lifetimeSeconds: HOUR,
        scope: 'password',
        userId: 1,
      }),
      createSession({
        ...sessions,
        lifetimeSeconds: HOUR,
        tenantId: TENANT,
        userId: 1,
      }),
    ]);

    expect(
      results.map(
        (result) =>
          result.status === 'rejected' &&
          result.reason instanceof PersistenceError,
      ),
    ).toEqual([true, true]);
    await expect(readHashes()).resolves.toEqual(new Set());
  });

  describe('in a table with a scope and a tenant', () => {
    beforeEach(async () => {
      await addScopeAndTenant();
    });

    it('finds the scope and the tenant the session was created with', async () => {
      const { expiresAt, token } = await createSession({
        ...sessions,
        lifetimeSeconds: HOUR,
        scope: 'password',
        tenantId: TENANT.toUpperCase(),
        userId: 1,
      });

      await expect(findSession({ ...sessions, token })).resolves.toEqual({
        expiresAt,
        scope: 'password',
        tenantId: TENANT,
        userId: 1,
      });
    });

    it.each([
      { name: 'text', type: 'text', value: "'shadow'" },
      {
        name: 'a row type with a scope and a tenant',
        type: '"select".lookalike',
        value: 'ROW(NULL, NULL)',
      },
    ])(
      'reads the scope and the tenant beside a column named session of type $name',
      async ({ type, value }) => {
        await getPool().query(`
          CREATE TYPE "select".lookalike AS (scope text, tenant_id text);
          ALTER TABLE ${target} ADD COLUMN session ${type};
        `);
        const { expiresAt, token } = await createSession({
          ...sessions,
          lifetimeSeconds: HOUR,
          scope: 'password',
          tenantId: TENANT,
          userId: 1,
        });
        await getPool().query(`UPDATE ${target} SET session = ${value}`);

        await expect(findSession({ ...sessions, token })).resolves.toEqual({
          expiresAt,
          scope: 'password',
          tenantId: TENANT,
          userId: 1,
        });
      },
    );

    it('creates a session inside withTenant, and finds it by its token under any tenant', async () => {
      const { token } = await withTenant({
        run: (tx) =>
          createSession({
            ...sessions,
            lifetimeSeconds: HOUR,
            tenantId: TENANT,
            tx,
            userId: 1,
          }),
        tenantId: TENANT,
      });

      await expect(
        withTenant({
          run: (tx) => findSession({ ...sessions, token, tx }),
          tenantId: OTHER_TENANT,
        }),
      ).resolves.toMatchObject({ scope: null, tenantId: TENANT, userId: 1 });
      await expect(findSession({ ...sessions, token })).resolves.toMatchObject({
        tenantId: TENANT,
      });
    });

    it('ends the sessions of one user in one tenant and keeps the rest', async () => {
      await logInTo({ tenantId: TENANT, userId: 1 });
      await logInTo({ tenantId: TENANT, userId: 1 });
      const inOther = await logInTo({ tenantId: OTHER_TENANT, userId: 1 });
      const ofOther = await logInTo({ tenantId: TENANT, userId: 2 });
      const withoutTenant = await logIn(1);

      await endUserSessions({ ...sessions, tenantId: TENANT, userId: 1 });

      await expect(readHashes()).resolves.toEqual(
        hashesOf(inOther.token, ofOther.token, withoutTenant.token),
      );
    });
  });

  it('stores the hash and has the plain token nowhere in the row', async () => {
    const { token } = await logIn(1);
    const { rows } = await getPool().query<{ readonly row: string }>(
      `SELECT to_jsonb(stored)::text AS row FROM ${target} AS stored`,
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.row).toContain(toTokenHash(token));
    expect(rows[0]?.row).not.toContain(token);
  });

  it('ends one session, and ending it again changes nothing', async () => {
    const ended = await logIn(1);
    const other = await logIn(1);

    await endSession({ ...sessions, token: ended.token });
    await endSession({ ...sessions, token: ended.token });

    await expect(
      findSession({ ...sessions, token: ended.token }),
    ).resolves.toBeUndefined();
    await expect(readHashes()).resolves.toEqual(hashesOf(other.token));
  });

  it('ends every session of one user and none of another', async () => {
    await logIn(1);
    await logIn(1);
    const other = await logIn(2);

    await endUserSessions({ ...sessions, userId: 1 });

    await expect(readHashes()).resolves.toEqual(hashesOf(other.token));
  });

  it('does not find an expired session, although its row is still there', async () => {
    const { token } = await logIn(1);
    await expire(token);

    await expect(findSession({ ...sessions, token })).resolves.toBeUndefined();
    await expect(readHashes()).resolves.toEqual(hashesOf(token));
  });

  it.each([
    { name: 'an unknown token', token: 'a'.repeat(43) },
    { name: 'a malformed token', token: "' OR true --" },
    { name: 'no token', token: undefined },
  ])('does not find a session for $name', async ({ token }) => {
    await logIn(1);

    await expect(findSession({ ...sessions, token })).resolves.toBeUndefined();
  });

  it('does not take the stored hash for a token', async () => {
    const { token } = await logIn(1);

    await expect(
      findSession({ ...sessions, token: toTokenHash(token) }),
    ).resolves.toBeUndefined();
  });

  it('deletes the expired rows and only those', async () => {
    const expired = await logIn(1);
    const current = await logIn(1);
    await expire(expired.token);

    await deleteExpiredSessions(sessions);

    await expect(readHashes()).resolves.toEqual(hashesOf(current.token));
  });

  it.each(['2001-01-01T00:00:00Z', '2099-01-01T00:00:00Z'])(
    'takes the time from the database while this process believes it is %s',
    async (wrongTime) => {
      const { rows } = await getPool().query<{ readonly now: Date }>(
        'SELECT now()',
      );
      const databaseTime = Number(rows[0]?.now);
      vi.useFakeTimers({ now: new Date(wrongTime), toFake: ['Date'] });

      const expired = await logIn(1);
      await expire(expired.token);
      const current = await logIn(1);
      const lifetime = current.expiresAt.getTime() - databaseTime;

      expect(lifetime).toBeGreaterThanOrEqual(HOUR * 1000);
      expect(lifetime).toBeLessThan((HOUR + 60) * 1000);
      await expect(
        findSession({ ...sessions, token: current.token }),
      ).resolves.toMatchObject({ userId: 1 });
      await expect(
        findSession({ ...sessions, token: expired.token }),
      ).resolves.toBeUndefined();

      await deleteExpiredSessions(sessions);

      await expect(readHashes()).resolves.toEqual(hashesOf(current.token));
    },
  );

  it('keeps what a committed transaction did with all five functions', async () => {
    const ended = await logIn(1);
    const expired = await logIn(1);
    const ofOther = await logIn(2);
    await expire(expired.token);

    const created = await withTransaction({
      run: async (tx) => {
        await endSession({ ...sessions, token: ended.token, tx });
        await endUserSessions({ ...sessions, tx, userId: 2 });
        await deleteExpiredSessions({ ...sessions, tx });
        const session = await createSession({
          ...sessions,
          lifetimeSeconds: HOUR,
          tx,
          userId: 1,
        });

        await expect(
          findSession({ ...sessions, token: session.token, tx }),
        ).resolves.toMatchObject({ userId: 1 });
        await expect(
          findSession({ ...sessions, token: session.token }),
        ).resolves.toBeUndefined();
        await expect(
          findSession({ ...sessions, token: ofOther.token }),
        ).resolves.toMatchObject({ userId: 2 });

        return session;
      },
    });

    await expect(readHashes()).resolves.toEqual(hashesOf(created.token));
  });

  it('undoes all of it when the transaction rolls back', async () => {
    const first = await logIn(1);
    const expired = await logIn(1);
    const ofOther = await logIn(2);
    await expire(expired.token);

    await expect(
      withTransaction({
        run: async (tx) => {
          await endSession({ ...sessions, token: first.token, tx });
          await endUserSessions({ ...sessions, tx, userId: 2 });
          await deleteExpiredSessions({ ...sessions, tx });
          await createSession({
            ...sessions,
            lifetimeSeconds: HOUR,
            tx,
            userId: 1,
          });
          throw new Error('roll back');
        },
      }),
    ).rejects.toThrow('roll back');

    await expect(readHashes()).resolves.toEqual(
      hashesOf(first.token, expired.token, ofOther.token),
    );
  });

  it('notices an end that passes while a transaction is open', async () => {
    await withTransaction({
      run: async (tx) => {
        await tx.query('SELECT pg_sleep(0.2)');
        const { rows } = await tx.query<{ readonly time: Date }>(
          'SELECT clock_timestamp() AS time',
        );
        const { expiresAt, token } = await createSession({
          ...sessions,
          lifetimeSeconds: 1,
          tx,
          userId: 1,
        });
        expect(expiresAt.getTime()).toBeGreaterThanOrEqual(
          Number(rows[0]?.time) + 1000,
        );

        await tx.query('SELECT pg_sleep(1.1)');
        await expect(
          findSession({ ...sessions, token, tx }),
        ).resolves.toBeUndefined();

        await deleteExpiredSessions({ ...sessions, tx });
      },
    });

    await expect(readHashes()).resolves.toEqual(new Set());
  });

  it.each<{
    readonly other: SessionUserId;
    readonly type: string;
    readonly userId: SessionUserId;
  }>([
    { other: 2, type: 'integer', userId: 1 },
    {
      other: '9007199254740992',
      type: 'bigint',
      userId: '9007199254740993',
    },
    {
      other: '0198c0de-0000-7000-8000-000000000002',
      type: 'uuid',
      userId: '0198c0de-0000-7000-8000-000000000001',
    },
  ])('works with ids of type $type', async ({ other, type, userId }) => {
    await createTables(type);
    await addUsers(userId, other);
    const mine = await logIn(userId);
    const theirs = await logIn(other);

    await expect(
      findSession({ ...sessions, token: mine.token }),
    ).resolves.toEqual({
      expiresAt: mine.expiresAt,
      scope: null,
      tenantId: null,
      userId,
    });

    await endUserSessions({ ...sessions, userId });

    await expect(readHashes()).resolves.toEqual(hashesOf(theirs.token));
  });

  it('refuses a session for a user who does not exist', async () => {
    await expect(logIn(3)).rejects.toThrow(ForeignKeyViolationError);
  });

  it('throws a database error from every function', async () => {
    const { token } = await logIn(1);
    await getPool().query(`DROP TABLE ${target}`);

    const results = await Promise.allSettled([
      logIn(1),
      findSession({ ...sessions, token }),
      endSession({ ...sessions, token }),
      endUserSessions({ ...sessions, userId: 1 }),
      deleteExpiredSessions(sessions),
    ]);

    expect(
      results.map(
        (result) =>
          result.status === 'rejected' &&
          result.reason instanceof PersistenceError,
      ),
    ).toEqual([true, true, true, true, true]);
  });
});
