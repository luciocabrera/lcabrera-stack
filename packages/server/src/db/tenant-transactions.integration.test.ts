/**
 * The actor and tenant helpers against a real Postgres, on a pool of one connection so
 * every transaction reuses the connection the last one released: whether a setting dies
 * with its transaction is a claim only the server can answer. SERVER_TEST_DATABASE_URL
 * names any database on a scratch server, with a user that may create databases. Unset,
 * it skips locally and fails under CI.
 */

import { Client } from 'pg';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TransactionClient } from './db.types.ts';

import { PersistenceError } from '../errors/persistence.error.ts';
import { closePool, getPool } from './get-pool.util.ts';
import { resolveTenant } from './resolve-tenant.util.ts';
import { setActor } from './set-actor.util.ts';
import { withActor } from './with-actor.util.ts';
import { withTenant } from './with-tenant.util.ts';

const DATABASE_URL = process.env.SERVER_TEST_DATABASE_URL;
const IS_CI = !['', '0', 'false'].includes(process.env.CI ?? '');
const SCRATCH = `server_tenancy_${String(process.pid)}_${String(Date.now())}`;

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const OTHER_TENANT = '0198c0de-0000-7000-8000-00000000000b';
const USER = '0198c0de-0000-7000-8000-000000000002';

type Settings = {
  readonly actor_id: string;
  readonly actor_kind: string;
  readonly pid: number;
  readonly tenant_id: string;
};

const SETTINGS_SQL = `SELECT pg_backend_pid() AS pid,
  coalesce(current_setting('app.tenant_id', true), '') AS tenant_id,
  coalesce(current_setting('app.actor_id', true), '') AS actor_id,
  coalesce(current_setting('app.actor_kind', true), '') AS actor_kind`;

const readSettings = async (tx?: TransactionClient) => {
  const { rows } = await (tx ?? getPool()).query<Settings>(SETTINGS_SQL);

  return rows[0];
};

const runOnServer = async (text: string) => {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();

  try {
    await client.query(text);
  } finally {
    await client.end();
  }
};

const readNotes = async () => {
  const { rows } = await getPool().query<{ readonly body: string }>(
    'SELECT body FROM app.notes ORDER BY body',
  );

  return rows.map((row) => row.body);
};

const expectClean = async (pid: number | undefined) => {
  await expect(readSettings()).resolves.toEqual({
    actor_id: '',
    actor_kind: '',
    pid,
    tenant_id: '',
  });
};

if (!DATABASE_URL && !IS_CI) {
  process.stderr.write(
    'Skipping the Postgres tenant transaction tests: SERVER_TEST_DATABASE_URL is unset.\n',
  );
}

it.runIf(IS_CI)(
  'has a database for the tenant transaction tests under CI',
  () => {
    expect(
      DATABASE_URL,
      'SERVER_TEST_DATABASE_URL must be set under CI',
    ).toBeTruthy();
  },
);

describe.runIf(DATABASE_URL)(
  'actor and tenant transactions in Postgres',
  () => {
    beforeAll(async () => {
      const url = new URL(String(DATABASE_URL));

      await runOnServer(`CREATE DATABASE ${SCRATCH}`);
      vi.stubEnv('DB_HOST', url.hostname);
      vi.stubEnv('DB_NAME', SCRATCH);
      vi.stubEnv('DB_PASSWORD', decodeURIComponent(url.password) || 'unused');
      vi.stubEnv('DB_PORT', url.port || '5432');
      vi.stubEnv('DB_POOL_MAX', '1');
      vi.stubEnv('DB_USER', decodeURIComponent(url.username));
    });

    afterAll(async () => {
      await closePool();
      vi.unstubAllEnvs();
      await runOnServer(`DROP DATABASE IF EXISTS ${SCRATCH} WITH (FORCE)`);
    });

    beforeEach(async () => {
      await getPool().query(`
      DROP SCHEMA IF EXISTS app CASCADE;
      CREATE SCHEMA app;
      CREATE TABLE app.notes (body text PRIMARY KEY);
      CREATE TABLE app.tenants (id uuid PRIMARY KEY, key text NOT NULL UNIQUE);
    `);
    });

    it('shows the tenant inside withTenant, and leaves the reused connection with none', async () => {
      const inside = await withTenant({
        run: async (tx) => readSettings(tx),
        tenantId: TENANT,
      });

      expect(inside).toMatchObject({
        actor_id: '',
        actor_kind: '',
        tenant_id: TENANT,
      });
      await expectClean(inside?.pid);
    });

    it('shows the actor and the tenant inside withActor, and leaves the reused connection with neither', async () => {
      const inside = await withActor({
        actor: { id: USER, kind: 'user' },
        run: async (tx) => readSettings(tx),
        tenantId: TENANT,
      });

      expect(inside).toMatchObject({
        actor_id: USER,
        actor_kind: 'user',
        tenant_id: TENANT,
      });
      await expectClean(inside?.pid);
    });

    it('rolls back a rejected run and leaves the reused connection clean', async () => {
      const seen: { pid?: number } = {};

      await expect(
        withActor({
          actor: { id: 'nightly-import', kind: 'script' },
          run: async (tx) => {
            const settings = await readSettings(tx);
            seen.pid = settings?.pid;
            await tx.query(`INSERT INTO app.notes (body) VALUES ('written')`);
            throw new Error('roll back');
          },
          tenantId: TENANT,
        }),
      ).rejects.toThrow('roll back');

      await expect(readNotes()).resolves.toEqual([]);
      await expectClean(seen.pid);
    });

    it('leaves the reused connection clean after a statement aborted the transaction', async () => {
      const seen: { pid?: number } = {};

      await expect(
        withTenant({
          run: async (tx) => {
            const settings = await readSettings(tx);
            seen.pid = settings?.pid;
            await tx.query(`INSERT INTO app.notes (body) VALUES ('written')`);
            await tx.query('SELECT 1 / 0');
          },
          tenantId: TENANT,
        }),
      ).rejects.toThrow('division by zero');

      await expect(readNotes()).resolves.toEqual([]);
      await expectClean(seen.pid);
    });

    it('commits what a run wrote', async () => {
      await withTenant({
        run: async (tx) => {
          await tx.query(`INSERT INTO app.notes (body) VALUES ('kept')`);
        },
        tenantId: TENANT,
      });

      await expect(readNotes()).resolves.toEqual(['kept']);
    });

    it('refuses to switch a transaction to another tenant, and accepts the same one again', async () => {
      await expect(
        withTenant({
          run: async (tx) => {
            await setActor({
              actor: { id: 'cron', kind: 'script' },
              tenantId: TENANT.toUpperCase(),
              tx,
            });
            const same = await readSettings(tx);

            expect(same).toMatchObject({
              actor_id: 'cron',
              actor_kind: 'script',
              tenant_id: TENANT,
            });

            await setActor({
              actor: { id: 'cron', kind: 'script' },
              tenantId: OTHER_TENANT,
              tx,
            });
          },
          tenantId: TENANT,
        }),
      ).rejects.toThrow('This transaction already runs for another tenant.');
      const after = await readSettings();
      await expectClean(after?.pid);
    });

    it('resolves the configured tenant key to its id', async () => {
      await getPool().query(
        `INSERT INTO app.tenants (id, key) VALUES ($1, 'acme'), ($2, 'other')`,
        [TENANT, OTHER_TENANT],
      );

      await expect(
        resolveTenant({
          env: { TENANT_KEY: 'acme' },
          schema: 'app',
          table: 'tenants',
        }),
      ).resolves.toBe(TENANT);
      await expect(
        resolveTenant({
          env: { TENANT_KEY: 'missing' },
          schema: 'app',
          table: 'tenants',
        }),
      ).rejects.toThrow('no row of app.tenants has that key');
    });

    it('surfaces a missing tenants table as a database error', async () => {
      await expect(
        resolveTenant({
          env: { TENANT_KEY: 'acme' },
          schema: 'app',
          table: 'absent',
        }),
      ).rejects.toBeInstanceOf(PersistenceError);
    });
  },
);
