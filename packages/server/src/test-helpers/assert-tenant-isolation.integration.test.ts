/**
 * The isolation helper against a real Postgres 18 or later, pointed at a setup the
 * generated SQL protects and at the same setup broken one way at a time. A mocked client
 * reports green on a missing policy, so only a real database shows the helper catches one.
 */

import type { PoolClient } from 'pg';

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { Probe } from './test-helpers.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { withTransaction } from '../db/with-transaction.util.ts';
import { createTemporaryPassword } from '../temporary-passwords/create-temporary-password.util.ts';
import {
  CURRENT_TENANT_SQL,
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toLoginMembershipsSql } from '../tenancy/to-login-memberships-sql.util.ts';
import { toLoginTemporaryPasswordsSql } from '../tenancy/to-login-temporary-passwords-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { assertTenantIsolation } from './assert-tenant-isolation.util.ts';
import { probeStatement } from './probe-statement.util.ts';

const SCRATCH = `server_test_helpers_1829_${SUFFIX}`;
const OWNER = `helpers_owner_${SUFFIX}`;
const APP = `helpers_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';
const USER_2 = '0198c0de-0000-7000-8000-000000000002';

const TABLES = ['memberships', 'temporary_passwords', 'notes'];

const LOGIN_TEMPORARY_PASSWORDS_SQL = toLoginTemporaryPasswordsSql({
  role: APP,
  schema: SCHEMA,
  table: 'temporary_passwords',
});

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
  id integer GENERATED ALWAYS AS IDENTITY,
  body text NOT NULL,
  PRIMARY KEY (tenant_id, id)
);
${TABLES.map((table) => toRowSecuritySql({ schema: SCHEMA, table })).join('\n')}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: TABLES })}
SET ROLE ${OWNER};
${toLoginMembershipsSql({ memberships: 'memberships', role: APP, schema: SCHEMA, tenants: 'tenants' })}
${LOGIN_TEMPORARY_PASSWORDS_SQL}
RESET ROLE;`;

const FIRST_TENANT_SQL = `
INSERT INTO ${SCHEMA}.tenants (id, key, name) VALUES ('${TENANT_A}', 'a', 'Tenant A');
INSERT INTO ${SCHEMA}.memberships (tenant_id, user_id, status) VALUES ('${TENANT_A}', '${USER_1}', 'active');
INSERT INTO ${SCHEMA}.temporary_passwords (tenant_id, user_id, secret_hash, purpose, expires_at)
  VALUES ('${TENANT_A}', '${USER_1}', 'first-hash', 'first', now() + interval '1 day');
INSERT INTO ${SCHEMA}.notes (tenant_id, body) VALUES ('${TENANT_A}', 'a1');`;

type SeedArgs = {
  readonly tx: TransactionClient;
};

const seedAll = async ({ tx }: SeedArgs) => {
  await tx.query(
    `INSERT INTO ${SCHEMA}.memberships (user_id, status) VALUES ($1, 'active')`,
    [USER_2],
  );
  await createTemporaryPassword({
    purpose: 'first',
    schema: SCHEMA,
    table: 'temporary_passwords',
    tx,
    userId: USER_2,
  });
  await tx.query(`INSERT INTO ${SCHEMA}.notes (body) VALUES ('b1')`);
};

const ARGS = {
  appRole: APP,
  schema: SCHEMA,
  seed: seedAll,
  tables: TABLES,
  tenantId: TENANT_A,
  tenants: 'tenants',
  userId: USER_1,
};

const readState = async () => {
  const { rows } = await getPool().query<{
    readonly rows: readonly unknown[];
    readonly tenants: number;
  }>(
    `SELECT
       (SELECT count(*)::integer FROM ${SCHEMA}.tenants) AS tenants,
       (SELECT jsonb_agg(row ORDER BY row::text) FROM (
          SELECT to_jsonb(membership) AS row FROM ${SCHEMA}.memberships AS membership
          UNION ALL SELECT to_jsonb(password) FROM ${SCHEMA}.temporary_passwords AS password
          UNION ALL SELECT to_jsonb(note) FROM ${SCHEMA}.notes AS note
        ) AS every_row) AS rows`,
  );

  return rows[0];
};

const countCheckedOut = () => getPool().totalCount - getPool().idleCount;

const acquired: { client?: PoolClient } = {};

type BreakForArgs = {
  readonly broken: string;
  readonly restored: string;
};

const breakFor = async ({ broken, restored }: BreakForArgs) => {
  await getPool().query(broken);

  return async () => {
    await getPool().query(restored);
  };
};

const toNotesPolicySql = (tenant: string) =>
  `ALTER POLICY tenant_isolation ON ${SCHEMA}.notes USING (tenant_id = ${tenant}) WITH CHECK (tenant_id = ${tenant})`;

const expectFailures = async (failures: readonly string[]) => {
  await expect(assertTenantIsolation(ARGS)).rejects.toThrow(
    new Error(
      [
        'Tenant isolation does not hold:',
        ...failures.map((line) => `- ${line}`),
      ].join('\n'),
    ),
  );
};

requireDatabaseUnderCi('test helper');

describe.runIf(DATABASE_URL)('assertTenantIsolation in Postgres', () => {
  useScratchDatabase({ migration, name: SCRATCH, owner: OWNER, roles: [APP] });

  beforeAll(async () => {
    getPool().on('acquire', (client) => {
      acquired.client = client;
    });
    await getPool().query(FIRST_TENANT_SQL);
  });

  afterAll(() => {
    if (countCheckedOut() !== 0) {
      acquired.client?.release(true);
    }
  });

  beforeEach(() => {
    if (countCheckedOut() !== 0) {
      throw new Error('An earlier test left a connection checked out.');
    }
  });

  it('passes on tenant tables the generated SQL protects, returns its connection and leaves every row as it found it', async () => {
    const before = await readState();

    await expect(assertTenantIsolation(ARGS)).resolves.toBeUndefined();
    expect(countCheckedOut()).toBe(0);
    await expect(readState()).resolves.toEqual(before);
    expect(before?.tenants).toBe(1);
  });

  it('fails on a table whose policy is not forced, which a role that is not the owner cannot see', async () => {
    const restore = await breakFor({
      broken: `ALTER TABLE ${SCHEMA}.notes NO FORCE ROW LEVEL SECURITY`,
      restored: `ALTER TABLE ${SCHEMA}.notes FORCE ROW LEVEL SECURITY`,
    });

    try {
      await expectFailures([
        `"app"."notes": row-level security is not both enabled and forced, so the table's owner reads every tenant`,
      ]);
    } finally {
      await restore();
    }
  });

  it('fails on a table with no row-level security at all', async () => {
    const restore = await breakFor({
      broken: `ALTER TABLE ${SCHEMA}.notes DISABLE ROW LEVEL SECURITY`,
      restored: `ALTER TABLE ${SCHEMA}.notes ENABLE ROW LEVEL SECURITY`,
    });

    try {
      await expectFailures([
        `"app"."notes": row-level security is not both enabled and forced, so the table's owner reads every tenant`,
        `"app"."notes": a read from the first tenant found rows of the second`,
        `"app"."notes": an update from the first tenant changed rows of the second`,
        `"app"."notes": a delete from the first tenant removed rows of the second`,
        `"app"."notes": an insert naming the second tenant from the first failed with 23502, not with the policy's 42501`,
        `"app"."notes": a read with no tenant, on a connection that had one, found rows`,
        `"app"."notes": an insert with no tenant, on a connection that had one, failed with 23502, not with the policy's 42501`,
      ]);
    } finally {
      await restore();
    }
  });

  it('fails on a policy that casts the setting without NULLIF, which only a connection that had a tenant shows', async () => {
    const restore = await breakFor({
      broken: toNotesPolicySql("current_setting('app.tenant_id', true)::uuid"),
      restored: toNotesPolicySql(CURRENT_TENANT_SQL),
    });

    try {
      await expectFailures([
        `"app"."notes": a read with no tenant, on a connection that had one, failed with 22P02`,
        `"app"."notes": an insert with no tenant, on a connection that had one, failed with 22P02, not with the policy's 42501`,
      ]);
    } finally {
      await restore();
    }
  });

  it('fails on a login function that answers rows of a person other than the one it is given', async () => {
    const userFilter =
      'temporary_password.user_id = login_temporary_passwords.user_id';
    const ignoresId = LOGIN_TEMPORARY_PASSWORDS_SQL.replace(userFilter, 'true');
    expect(ignoresId).not.toBe(LOGIN_TEMPORARY_PASSWORDS_SQL);
    const restore = await breakFor({
      broken: ignoresId,
      restored: LOGIN_TEMPORARY_PASSWORDS_SQL,
    });

    try {
      await expectFailures([
        `"app".login_temporary_passwords: a call with the first tenant's person answered rows of the second tenant`,
      ]);
    } finally {
      await restore();
    }
  });

  it('fails on an app role that bypasses row-level security', async () => {
    const restore = await breakFor({
      broken: `ALTER ROLE ${APP} BYPASSRLS`,
      restored: `ALTER ROLE ${APP} NOBYPASSRLS`,
    });

    try {
      await expect(assertTenantIsolation(ARGS)).rejects.toThrow(
        `"app"."notes": a read from the first tenant found rows of the second`,
      );
    } finally {
      await restore();
    }
  });

  it('fails on a seed that leaves a table without a row of the second tenant', async () => {
    await expect(
      assertTenantIsolation({
        ...ARGS,
        seed: async ({ tx }) => {
          await tx.query(
            `INSERT INTO ${SCHEMA}.memberships (user_id, status) VALUES ($1, 'active')`,
            [USER_2],
          );
        },
      }),
    ).rejects.toThrow(
      new Error(
        [
          'Tenant isolation does not hold:',
          `- "app"."temporary_passwords": the seed wrote no row of the second tenant, so no read can show it hidden`,
          `- "app"."notes": the seed wrote no row of the second tenant, so no read can show it hidden`,
        ].join('\n'),
      ),
    );
  });

  it('lets a failing seed through and leaves every row as it found it', async () => {
    const before = await readState();

    await expect(
      assertTenantIsolation({
        ...ARGS,
        seed: async ({ tx }) => {
          await tx.query(`INSERT INTO ${SCHEMA}.notes (body) VALUES ('b1')`);
          throw new Error('seed exploded');
        },
      }),
    ).rejects.toThrow('seed exploded');
    await expect(readState()).resolves.toEqual(before);
  });

  it('releases the savepoint of each probe, so a run of probes leaves none behind', async () => {
    const probe = {
      action: `${SCHEMA}.notes: a read`,
      expect: 'none',
      failure: `${SCHEMA}.notes: a read found rows`,
      role: APP,
      tenantId: TENANT_A,
      text: `SELECT 1 FROM ${SCHEMA}.notes`,
      values: [],
    } satisfies Probe;

    await withTransaction({
      run: async (tx) => {
        await probeStatement({ probe, tx });
        await probeStatement({ probe, tx });
        await expect(
          tx.query('RELEASE SAVEPOINT tenant_isolation_probe'),
        ).rejects.toMatchObject({ code: '3B001' });
      },
    });
  });
});
