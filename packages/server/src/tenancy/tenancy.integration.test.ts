/**
 * The tenancy generators against a real Postgres 18 or later: whether a policy, a grant or
 * a function attribute holds is a claim the text alone cannot prove. SERVER_TEST_DATABASE_URL
 * names any database on a scratch server, with a superuser. The suite creates a database and
 * two roles of its own and drops them afterwards. Unset, it skips locally and fails under CI.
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

import type { TransactionClient } from '../db/db.types.ts';

import { closePool, getPool } from '../db/get-pool.util.ts';
import { withTransaction } from '../db/with-transaction.util.ts';
import {
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from './tenancy.constants.ts';
import { toAppRoleSql } from './to-app-role-sql.util.ts';
import { toLoginMembershipsSql } from './to-login-memberships-sql.util.ts';
import { toLoginTemporaryPasswordsSql } from './to-login-temporary-passwords-sql.util.ts';
import { toRowSecuritySql } from './to-row-security-sql.util.ts';

const DATABASE_URL = process.env.SERVER_TEST_DATABASE_URL;
const IS_CI = !['', '0', 'false'].includes(process.env.CI ?? '');
const SUFFIX = `${String(process.pid)}_${String(Date.now())}`;
const SCRATCH = `server_tenancy_1821_${SUFFIX}`;
const OWNER = `tenancy_owner_${SUFFIX}`;
const APP = `tenancy_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const TENANT_C = '0198c0de-0000-7000-8000-00000000000c';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';
const USER_2 = '0198c0de-0000-7000-8000-000000000002';
const NOBODY = '0198c0de-0000-7000-8000-000000000009';

const TENANT_TABLES = ['memberships', 'temporary_passwords', 'notes'];
const VERSION_SOURCE = "pg_catalog.current_setting('server_version_num')";

const runOnServer = async (text: string) => {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();

  try {
    await client.query(text);
  } finally {
    await client.end();
  }
};

const migration = () => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.tenants (id uuid PRIMARY KEY, key text NOT NULL UNIQUE, name text NOT NULL);
CREATE TABLE ${SCHEMA}.memberships (
  ${TENANT_ID_COLUMN_SQL} REFERENCES ${SCHEMA}.tenants (id),
  user_id uuid NOT NULL,
  status text NOT NULL,
  PRIMARY KEY (tenant_id, user_id)
);
CREATE TABLE ${SCHEMA}.temporary_passwords (
  ${TENANT_ID_COLUMN_SQL},
  id integer GENERATED ALWAYS AS IDENTITY,
  user_id uuid NOT NULL,
  secret_hash text NOT NULL,
  purpose text NOT NULL,
  expires_at timestamptz NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0,
  used_at timestamptz,
  PRIMARY KEY (tenant_id, id)
);
CREATE TABLE ${SCHEMA}.notes (
  ${TENANT_ID_COLUMN_SQL},
  id serial,
  body text NOT NULL,
  PRIMARY KEY (tenant_id, id)
);
CREATE TABLE ${SCHEMA}.ledger (id integer PRIMARY KEY);
CREATE FUNCTION ${SCHEMA}.before_roles() RETURNS integer LANGUAGE sql AS 'SELECT 1';
${TENANT_TABLES.map((table) => toRowSecuritySql({ schema: SCHEMA, table })).join('\n')}
RESET ROLE;
${toAppRoleSql({
  owner: OWNER,
  role: APP,
  schema: SCHEMA,
  sequences: ['notes_id_seq'],
  tables: TENANT_TABLES,
})}
SET ROLE ${OWNER};
CREATE FUNCTION ${SCHEMA}.after_roles() RETURNS integer LANGUAGE sql AS 'SELECT 2';
${toLoginMembershipsSql({ memberships: 'memberships', role: APP, schema: SCHEMA, tenants: 'tenants' })}
${toLoginTemporaryPasswordsSql({ role: APP, schema: SCHEMA, table: 'temporary_passwords' })}
RESET ROLE;`;

const seed = () =>
  getPool().query(`
    TRUNCATE ${SCHEMA}.notes, ${SCHEMA}.temporary_passwords, ${SCHEMA}.memberships, ${SCHEMA}.tenants;
    INSERT INTO ${SCHEMA}.tenants (id, key, name) VALUES
      ('${TENANT_A}', 'a', 'Tenant A'), ('${TENANT_B}', 'b', 'Tenant B'), ('${TENANT_C}', 'c', 'Tenant C');
    INSERT INTO ${SCHEMA}.memberships (tenant_id, user_id, status) VALUES
      ('${TENANT_A}', '${USER_1}', 'active'),
      ('${TENANT_B}', '${USER_1}', 'invited'),
      ('${TENANT_C}', '${USER_1}', 'disabled'),
      ('${TENANT_B}', '${USER_2}', 'active');
    INSERT INTO ${SCHEMA}.temporary_passwords
      (tenant_id, user_id, secret_hash, purpose, expires_at, failed_attempts, used_at) VALUES
      ('${TENANT_A}', '${USER_1}', 'fresh', 'first', now() + interval '1 day', 0, NULL),
      ('${TENANT_A}', '${USER_1}', 'four-tries', 'reset', now() + interval '1 day', 4, NULL),
      ('${TENANT_A}', '${USER_1}', 'five-tries', 'reset', now() + interval '1 day', 5, NULL),
      ('${TENANT_A}', '${USER_1}', 'used', 'reset', now() + interval '1 day', 0, now()),
      ('${TENANT_B}', '${USER_1}', 'expired', 'reset', now() - interval '1 second', 0, NULL),
      ('${TENANT_B}', '${USER_2}', 'theirs', 'first', now() + interval '1 day', 0, NULL);
    INSERT INTO ${SCHEMA}.notes (tenant_id, body) VALUES
      ('${TENANT_A}', 'a1'), ('${TENANT_A}', 'a2'), ('${TENANT_B}', 'b1');
  `);

type AsRoleArgs<TResult> = {
  readonly role?: string;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenant?: string;
};

const asRole = <TResult>({ role = APP, run, tenant }: AsRoleArgs<TResult>) =>
  withTransaction({
    run: async (tx) => {
      await tx.query(`SET LOCAL ROLE ${role}`);

      if (tenant !== undefined) {
        await tx.query("SELECT set_config('app.tenant_id', $1, true)", [
          tenant,
        ]);
      }

      return run(tx);
    },
  });

const readBodies = async (tx: TransactionClient) => {
  const { rows } = await tx.query<{ readonly body: string }>(
    `SELECT body FROM ${SCHEMA}.notes ORDER BY body`,
  );

  return rows.map((row) => row.body);
};

const readAllNotes = async () => {
  const { rows } = await getPool().query<{
    readonly body: string;
    readonly tenant_id: string;
  }>(`SELECT tenant_id, body FROM ${SCHEMA}.notes ORDER BY body`);

  return rows;
};

const readBackendPid = async (tx: TransactionClient) => {
  const { rows } = await tx.query<{ readonly pid: number }>(
    'SELECT pg_backend_pid() AS pid',
  );

  return rows[0]?.pid;
};

const stubVersion = (version: string) =>
  POSTGRES_VERSION_GUARD_SQL.replace(VERSION_SOURCE, () => `'${version}'`);

const isGuardedTablePresent = async () => {
  const { rows } = await getPool().query<{ readonly present: boolean }>(
    `SELECT to_regclass('${SCHEMA}.guarded') IS NOT NULL AS present`,
  );

  return rows[0]?.present;
};

if (!DATABASE_URL && !IS_CI) {
  process.stderr.write(
    'Skipping the Postgres tenancy tests: SERVER_TEST_DATABASE_URL is unset.\n',
  );
}

it.runIf(IS_CI)('has a database for the tenancy tests under CI', () => {
  expect(
    DATABASE_URL,
    'SERVER_TEST_DATABASE_URL must be set under CI',
  ).toBeTruthy();
});

describe.runIf(DATABASE_URL)('tenant isolation in Postgres', () => {
  beforeAll(async () => {
    const url = new URL(String(DATABASE_URL));

    await runOnServer(`CREATE DATABASE ${SCRATCH}`);
    await runOnServer(`CREATE ROLE ${OWNER} NOLOGIN NOSUPERUSER BYPASSRLS`);
    vi.stubEnv('DB_HOST', url.hostname);
    vi.stubEnv('DB_NAME', SCRATCH);
    vi.stubEnv('DB_PASSWORD', decodeURIComponent(url.password) || 'unused');
    vi.stubEnv('DB_POOL_MAX', '1');
    vi.stubEnv('DB_PORT', url.port || '5432');
    vi.stubEnv('DB_USER', decodeURIComponent(url.username));
    await getPool().query(migration());
  });

  afterAll(async () => {
    await closePool();
    vi.unstubAllEnvs();
    await runOnServer(`DROP DATABASE IF EXISTS ${SCRATCH} WITH (FORCE)`);
    await runOnServer(`DROP ROLE IF EXISTS ${APP}`);
    await runOnServer(`DROP ROLE IF EXISTS ${OWNER}`);
  });

  beforeEach(async () => {
    await seed();
  });

  describe('the version guard', () => {
    it('lets a migration through on this server, which is 18 or later', async () => {
      const { rows } = await getPool().query<{ readonly version: number }>(
        "SELECT current_setting('server_version_num')::integer AS version",
      );

      expect(rows[0]?.version).toBeGreaterThanOrEqual(180_000);
      await expect(
        getPool().query(POSTGRES_VERSION_GUARD_SQL),
      ).resolves.toBeDefined();
    });

    it('stops a migration below 18 before the statements after it run', async () => {
      expect(stubVersion('179999')).not.toBe(POSTGRES_VERSION_GUARD_SQL);

      await expect(
        getPool().query(
          `${stubVersion('179999')}\nCREATE TABLE ${SCHEMA}.guarded (id integer);`,
        ),
      ).rejects.toThrow('Postgres 18 or later is required');
      await expect(isGuardedTablePresent()).resolves.toBe(false);
    });

    it('lets version 18.0 through', async () => {
      await getPool().query(
        `${stubVersion('180000')}\nCREATE TABLE ${SCHEMA}.guarded (id integer);`,
      );

      await expect(isGuardedTablePresent()).resolves.toBe(true);
      await getPool().query(`DROP TABLE ${SCHEMA}.guarded`);
    });
  });

  describe('the tenant column and policy', () => {
    it('finds no rows and refuses an insert with no tenant, on a connection that had one', async () => {
      const first = await asRole({
        run: async (tx) => ({
          bodies: await readBodies(tx),
          pid: await readBackendPid(tx),
        }),
        tenant: TENANT_A,
      });
      const second = await asRole({
        run: async (tx) => {
          const { rows } = await tx.query<{ readonly setting: null | string }>(
            "SELECT current_setting('app.tenant_id', true) AS setting",
          );

          return {
            bodies: await readBodies(tx),
            pid: await readBackendPid(tx),
            setting: rows[0]?.setting,
          };
        },
      });

      expect(first).toEqual({ bodies: ['a1', 'a2'], pid: second.pid });
      expect(second).toEqual({ bodies: [], pid: first.pid, setting: '' });
    });

    it.each([
      {
        code: '23502',
        column: 'tenant_id',
        name: 'NOT NULL for a role that bypasses the policy',
        role: OWNER,
      },
      {
        code: '42501',
        column: undefined,
        name: 'the policy for the app role, whose check runs before NOT NULL',
        role: APP,
      },
    ])(
      'refuses an insert with no tenant, on a connection that had one, on $name',
      async ({ code, column, role }) => {
        const pid = await asRole({
          role,
          run: async (tx) => {
            await tx.query(
              `INSERT INTO ${SCHEMA}.notes (body) VALUES ('with tenant')`,
            );

            return readBackendPid(tx);
          },
          tenant: TENANT_A,
        });
        const before = await readAllNotes();

        await expect(
          asRole({
            role,
            run: async (tx) => {
              expect(await readBackendPid(tx)).toBe(pid);
              await tx.query(
                `INSERT INTO ${SCHEMA}.notes (body) VALUES ('no tenant')`,
              );
            },
          }),
        ).rejects.toMatchObject({ code, column });
        await expect(readAllNotes()).resolves.toEqual(before);
      },
    );

    it('fills the tenant column from the tenant of the transaction', async () => {
      await asRole({
        run: (tx) =>
          tx.query(`INSERT INTO ${SCHEMA}.notes (body) VALUES ('a3')`),
        tenant: TENANT_A,
      });

      await expect(readAllNotes()).resolves.toContainEqual({
        body: 'a3',
        tenant_id: TENANT_A,
      });
    });

    it('hides a second tenant from reads and keeps it out of updates and deletes', async () => {
      const result = await asRole({
        run: async (tx) => {
          const bodies = await readBodies(tx);
          const named = await tx.query(
            `SELECT body FROM ${SCHEMA}.notes WHERE tenant_id = $1`,
            [TENANT_B],
          );
          const updated = await tx.query(
            `UPDATE ${SCHEMA}.notes SET body = body || '!'`,
          );
          const deleted = await tx.query(`DELETE FROM ${SCHEMA}.notes`);

          return {
            bodies,
            deleted: deleted.rowCount,
            named: named.rowCount,
            updated: updated.rowCount,
          };
        },
        tenant: TENANT_A,
      });

      expect(result).toEqual({
        bodies: ['a1', 'a2'],
        deleted: 2,
        named: 0,
        updated: 2,
      });
      await expect(readAllNotes()).resolves.toEqual([
        { body: 'b1', tenant_id: TENANT_B },
      ]);
    });

    it.each([
      {
        name: 'an insert',
        text: `INSERT INTO ${SCHEMA}.notes (tenant_id, body) VALUES ('${TENANT_B}', 'planted')`,
      },
      {
        name: 'an update',
        text: `UPDATE ${SCHEMA}.notes SET tenant_id = '${TENANT_B}'`,
      },
    ])("refuses $name that names another tenant's id", async ({ text }) => {
      const before = await readAllNotes();

      await expect(
        asRole({ run: (tx) => tx.query(text), tenant: TENANT_A }),
      ).rejects.toMatchObject({ code: '42501' });
      await expect(readAllNotes()).resolves.toEqual(before);
    });

    it('holds the table owner to the policy when it cannot bypass row-level security', async () => {
      const { rows } = await getPool().query(
        `SELECT relname, relrowsecurity, relforcerowsecurity,
           (SELECT count(*)::integer FROM pg_policy WHERE polrelid = class.oid) AS policies
         FROM pg_class AS class
         WHERE relnamespace = '${SCHEMA}'::regnamespace AND relname = ANY ($1)
         ORDER BY relname`,
        [TENANT_TABLES],
      );

      expect(rows).toEqual(
        ['memberships', 'notes', 'temporary_passwords'].map((relname) => ({
          policies: 1,
          relforcerowsecurity: true,
          relname,
          relrowsecurity: true,
        })),
      );

      await getPool().query(`ALTER ROLE ${OWNER} NOBYPASSRLS`);

      try {
        await expect(
          asRole({ role: OWNER, run: readBodies, tenant: TENANT_A }),
        ).resolves.toEqual(['a1', 'a2']);
        await expect(asRole({ role: OWNER, run: readBodies })).resolves.toEqual(
          [],
        );
      } finally {
        await getPool().query(`ALTER ROLE ${OWNER} BYPASSRLS`);
      }
    });
  });

  describe('the app role', () => {
    it('is neither a superuser nor able to bypass row-level security', async () => {
      const { rows } = await getPool().query(
        `SELECT rolsuper, rolbypassrls, rolcanlogin, rolcreatedb, rolcreaterole, rolreplication
         FROM pg_roles WHERE rolname = $1`,
        [APP],
      );

      expect(rows).toEqual([
        {
          rolbypassrls: false,
          rolcanlogin: true,
          rolcreatedb: false,
          rolcreaterole: false,
          rolreplication: false,
          rolsuper: false,
        },
      ]);
    });

    it('uses the schema and cannot create in it', async () => {
      const { rows } = await getPool().query(
        `SELECT has_schema_privilege($1, $2, 'USAGE') AS usage,
           has_schema_privilege($1, $2, 'CREATE') AS create`,
        [APP, SCHEMA],
      );

      expect(rows).toEqual([{ create: false, usage: true }]);
    });

    it.each([
      ...TENANT_TABLES.map((table) => ({ granted: true, table })),
      { granted: false, table: 'ledger' },
      { granted: false, table: 'tenants' },
    ])(
      'has DML and nothing more on $table only if it was granted',
      async ({ granted, table }) => {
        const privileges = [
          'SELECT',
          'INSERT',
          'UPDATE',
          'DELETE',
          'TRUNCATE',
          'REFERENCES',
          'TRIGGER',
        ];
        const { rows } = await getPool().query<{
          readonly allowed: boolean;
          readonly privilege: string;
        }>(
          `SELECT privilege, has_table_privilege($1, $2, privilege) AS allowed
           FROM unnest($3::text[]) AS privilege`,
          [APP, `${SCHEMA}.${table}`, privileges],
        );

        expect(rows).toEqual(
          privileges.map((privilege, index) => ({
            allowed: granted && index < 4,
            privilege,
          })),
        );
      },
    );

    it('can use the sequence a serial column inserts through', async () => {
      const { rows } = await getPool().query(
        `SELECT has_sequence_privilege($1, $2, 'USAGE') AS usage`,
        [APP, `${SCHEMA}.notes_id_seq`],
      );

      expect(rows).toEqual([{ usage: true }]);
      await expect(
        asRole({
          run: (tx) =>
            tx.query(`INSERT INTO ${SCHEMA}.notes (body) VALUES ('a4')`),
          tenant: TENANT_A,
        }),
      ).resolves.toMatchObject({ rowCount: 1 });
    });

    it('runs the two login functions and no other function the owner owns', async () => {
      const { rows } = await getPool().query(
        `SELECT proname, has_function_privilege($1, oid, 'EXECUTE') AS executable
         FROM pg_proc WHERE proowner = $2::regrole ORDER BY proname`,
        [APP, OWNER],
      );

      expect(rows).toEqual([
        { executable: false, proname: 'after_roles' },
        { executable: false, proname: 'before_roles' },
        { executable: true, proname: 'login_memberships' },
        { executable: true, proname: 'login_temporary_passwords' },
      ]);

      for (const name of ['before_roles', 'after_roles']) {
        await expect(
          asRole({ run: (tx) => tx.query(`SELECT ${SCHEMA}.${name}()`) }),
        ).rejects.toMatchObject({ code: '42501' });
      }
    });
  });

  describe('the login functions', () => {
    it('run as their owner with a fixed search path', async () => {
      const { rows } = await getPool().query(
        `SELECT proname, prosecdef, proconfig FROM pg_proc
         WHERE proname = ANY ($1) ORDER BY proname`,
        [['login_memberships', 'login_temporary_passwords']],
      );

      expect(rows).toEqual(
        ['login_memberships', 'login_temporary_passwords'].map((proname) => ({
          proconfig: [`search_path=pg_catalog, ${SCHEMA}`],
          proname,
          prosecdef: true,
        })),
      );
    });

    it.each([
      {
        expected: [
          { key: 'a', name: 'Tenant A', status: 'active', tenant_id: TENANT_A },
          {
            key: 'b',
            name: 'Tenant B',
            status: 'invited',
            tenant_id: TENANT_B,
          },
        ],
        userId: USER_1,
      },
      {
        expected: [
          { key: 'b', name: 'Tenant B', status: 'active', tenant_id: TENANT_B },
        ],
        userId: USER_2,
      },
      { expected: [], userId: NOBODY },
    ])(
      'answer the active and invited memberships of $userId and of no one else',
      async ({ expected, userId }) => {
        const { rows } = await asRole({
          run: (tx) =>
            tx.query(
              `SELECT * FROM ${SCHEMA}.login_memberships($1) ORDER BY key`,
              [userId],
            ),
        });

        expect(rows).toEqual(expected);
      },
    );

    it.each([
      { expected: ['four-tries', 'fresh'], userId: USER_1 },
      { expected: ['theirs'], userId: USER_2 },
      { expected: [], userId: NOBODY },
    ])(
      'answer the unused, unexpired temporary passwords of $userId under the try cap',
      async ({ expected, userId }) => {
        const { rows } = await asRole({
          run: (tx) =>
            tx.query<{ readonly secret_hash: string }>(
              `SELECT * FROM ${SCHEMA}.login_temporary_passwords($1) ORDER BY secret_hash`,
              [userId],
            ),
        });

        expect(rows.map((row) => row.secret_hash)).toEqual(expected);
      },
    );

    it('answer every column a login needs from a temporary password', async () => {
      const { rows } = await asRole({
        run: (tx) =>
          tx.query(`SELECT * FROM ${SCHEMA}.login_temporary_passwords($1)`, [
            USER_2,
          ]),
      });

      expect(rows).toEqual([
        {
          expires_at: expect.any(Date),
          failed_attempts: 0,
          id: expect.any(Number),
          purpose: 'first',
          secret_hash: 'theirs',
          tenant_id: TENANT_B,
        },
      ]);
    });

    it('end a temporary password by the statement clock, not the start of the transaction', async () => {
      const { rows } = await getPool().query<{ readonly expires_at: Date }>(
        `INSERT INTO ${SCHEMA}.temporary_passwords
           (tenant_id, user_id, secret_hash, purpose, expires_at)
         VALUES ($1, $2, 'soon', 'reset', clock_timestamp() + interval '1 second')
         RETURNING expires_at`,
        [TENANT_B, USER_2],
      );
      const expiresAt = Number(rows[0]?.expires_at);

      const result = await asRole({
        run: async (tx) => {
          const started = await tx.query<{ readonly now: Date }>(
            'SELECT now()',
          );
          const before = await tx.query<{ readonly secret_hash: string }>(
            `SELECT secret_hash FROM ${SCHEMA}.login_temporary_passwords($1) ORDER BY secret_hash`,
            [USER_2],
          );
          await tx.query('SELECT pg_sleep(1.2)');
          const after = await tx.query<{ readonly secret_hash: string }>(
            `SELECT secret_hash FROM ${SCHEMA}.login_temporary_passwords($1) ORDER BY secret_hash`,
            [USER_2],
          );

          return {
            after: after.rows.map((row) => row.secret_hash),
            before: before.rows.map((row) => row.secret_hash),
            started: Number(started.rows[0]?.now),
          };
        },
      });

      expect(result.started).toBeLessThan(expiresAt);
      expect(result.before).toEqual(['soon', 'theirs']);
      expect(result.after).toEqual(['theirs']);
    });
  });
});
