/**
 * The actor and tenant helpers against a real Postgres, on a pool of one connection so
 * every transaction reuses the connection the last one released: whether a setting dies
 * with its transaction is a claim only the server can answer. SERVER_TEST_DATABASE_URL
 * names any database on a scratch server; the suite works in a schema of its own there
 * and drops it afterwards. Unset, it skips locally and fails under CI.
 */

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
const SCHEMA = `server_tenancy_${String(process.pid)}_${String(Date.now())}`;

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

const readNotes = async () => {
  const { rows } = await getPool().query<{ readonly body: string }>(
    `SELECT body FROM ${SCHEMA}.notes ORDER BY body`,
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
    beforeAll(() => {
      const url = new URL(String(DATABASE_URL));
      const poolEnv = {
        DB_HOST: url.hostname,
        DB_NAME: decodeURIComponent(url.pathname.slice(1)),
        DB_PASSWORD: decodeURIComponent(url.password) || 'unused',
        DB_POOL_MAX: '1',
        DB_PORT: url.port || '5432',
        DB_USER: decodeURIComponent(url.username),
      };

      for (const [name, value] of Object.entries(poolEnv)) {
        vi.stubEnv(name, value);
      }
    });

    afterAll(async () => {
      await getPool().query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
      await closePool();
      vi.unstubAllEnvs();
    });

    beforeEach(async () => {
      await getPool().query(`
      DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE;
      CREATE SCHEMA ${SCHEMA};
      CREATE TABLE ${SCHEMA}.notes (body text PRIMARY KEY);
      CREATE TABLE ${SCHEMA}.tenants (id uuid PRIMARY KEY, key text NOT NULL UNIQUE);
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
            await tx.query(
              `INSERT INTO ${SCHEMA}.notes (body) VALUES ('written')`,
            );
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
            await tx.query(
              `INSERT INTO ${SCHEMA}.notes (body) VALUES ('written')`,
            );
            await tx.query('SELECT 1 / 0');
          },
          tenantId: TENANT,
        }),
      ).rejects.toThrow('division by zero');

      await expect(readNotes()).resolves.toEqual([]);
      await expectClean(seen.pid);
    });

    it('refuses an invalid tenant or actor before a query reaches the pool', async () => {
      const pool = getPool();
      const connect = vi.spyOn(pool, 'connect');
      const query = vi.spyOn(pool, 'query');
      const run = vi.fn();

      await expect(withTenant({ run, tenantId: 'acme' })).rejects.toThrow(
        RangeError,
      );
      await expect(
        withActor({
          actor: { id: 'nightly-import', kind: 'user' },
          run,
          tenantId: TENANT,
        }),
      ).rejects.toThrow(RangeError);
      expect(connect).not.toHaveBeenCalled();
      expect(query).not.toHaveBeenCalled();
      expect(run).not.toHaveBeenCalled();

      connect.mockRestore();
      query.mockRestore();
    });

    it('commits what a run wrote', async () => {
      await withTenant({
        run: async (tx) => {
          await tx.query(`INSERT INTO ${SCHEMA}.notes (body) VALUES ('kept')`);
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
        `INSERT INTO ${SCHEMA}.tenants (id, key) VALUES ($1, 'acme'), ($2, 'other')`,
        [TENANT, OTHER_TENANT],
      );

      await expect(
        resolveTenant({
          env: { TENANT_KEY: 'acme' },
          schema: SCHEMA,
          table: 'tenants',
        }),
      ).resolves.toBe(TENANT);
      await expect(
        resolveTenant({
          env: { TENANT_KEY: 'missing' },
          schema: SCHEMA,
          table: 'tenants',
        }),
      ).rejects.toThrow(`no row of ${SCHEMA}.tenants has that key`);
    });

    it('surfaces a missing tenants table as a database error', async () => {
      await expect(
        resolveTenant({
          env: { TENANT_KEY: 'acme' },
          schema: SCHEMA,
          table: 'absent',
        }),
      ).rejects.toBeInstanceOf(PersistenceError);
    });
  },
);
