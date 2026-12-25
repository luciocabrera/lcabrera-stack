/**
 * The login-event functions against a real Postgres 18 or later, as the app role on the
 * table the README documents: what a row keeps and which rows a delete takes, both by
 * the database clock, are claims a mocked client reports green on whether or not they
 * hold.
 */

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { LoginOutcome } from './login-events.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { ForeignKeyViolationError } from '../errors/foreign-key-violation.error.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { POSTGRES_VERSION_GUARD_SQL } from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  runAsRole,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { deleteOldLoginEvents } from './delete-old-login-events.util.ts';
import { LOGIN_OUTCOMES } from './login-events.constants.ts';
import { recordLoginEvent } from './record-login-event.util.ts';

const SCRATCH = `server_login_events_1825_${SUFFIX}`;
const OWNER = `login_events_owner_${SUFFIX}`;
const APP = `login_events_app_${SUFFIX}`;
const SCHEMA = 'app';
const TABLE = 'login_events';
const USER = '0198c0de-0000-7000-8000-000000000001';
const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const OTHER_TENANT = '0198c0de-0000-7000-8000-00000000000b';
const TYPED_PASSWORD = 'correct-horse-battery';

const events = { schema: SCHEMA, table: TABLE };

const migration = () => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.tenants (id uuid PRIMARY KEY);
INSERT INTO ${SCHEMA}.tenants (id) VALUES ('${TENANT}');
CREATE TABLE ${SCHEMA}.${TABLE} (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  at timestamptz NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('success', 'wrong_password', 'unknown_email', 'disabled', 'rate_limited', 'busy', 'logout')),
  user_id uuid,
  email text,
  address text,
  user_agent text,
  tenant_id uuid REFERENCES ${SCHEMA}.tenants (id) ON DELETE CASCADE,
  CHECK (outcome <> 'unknown_email' OR (user_id IS NULL AND email IS NULL))
);
CREATE INDEX ON ${SCHEMA}.${TABLE} (at);
CREATE INDEX ON ${SCHEMA}.${TABLE} (user_id, at);
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: [TABLE] })}`;

type StoredRow = {
  readonly address: null | string;
  readonly at: Date;
  readonly email: null | string;
  readonly outcome: LoginOutcome;
  readonly tenant_id: null | string;
  readonly user_agent: null | string;
  readonly user_id: null | string;
};

const asApp = <TResult>(run: (tx: TransactionClient) => Promise<TResult>) =>
  runAsRole({ role: APP, run });

const record = (outcome: LoginOutcome) =>
  asApp((tx) =>
    recordLoginEvent({
      ...events,
      address: '203.0.113.7',
      email: 'ada@example.org',
      outcome,
      tx,
      userAgent: 'Mozilla/5.0',
      userId: outcome === 'unknown_email' ? undefined : USER,
    }),
  );

const readRows = async () => {
  const { rows } = await getPool().query<StoredRow>(
    `SELECT outcome, user_id, email, address, user_agent, tenant_id, at FROM ${SCHEMA}.${TABLE} ORDER BY id`,
  );

  return rows;
};

const readDatabaseNow = async () => {
  const { rows } = await getPool().query<{ readonly now: Date }>(
    'SELECT statement_timestamp() AS now',
  );

  return rows[0]?.now.getTime() ?? Number.NaN;
};

type InsertAgedArgs = {
  readonly age: string;
  readonly label: string;
};

const insertAged = ({ age, label }: InsertAgedArgs) =>
  getPool().query(
    `INSERT INTO ${SCHEMA}.${TABLE} (at, outcome, address) VALUES (statement_timestamp() - $1::interval, 'success', $2)`,
    [age, label],
  );

const readLabels = async () => {
  const { rows } = await getPool().query<{ readonly address: string }>(
    `SELECT address FROM ${SCHEMA}.${TABLE} ORDER BY address`,
  );

  return rows.map((row) => row.address);
};

requireDatabaseUnderCi('login-event');

describe.runIf(DATABASE_URL)('login events in Postgres', () => {
  useScratchDatabase({ migration, name: SCRATCH, owner: OWNER, roles: [APP] });

  beforeEach(async () => {
    await getPool().query(`TRUNCATE ${SCHEMA}.${TABLE}`);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores every outcome, and no email and no person for an unknown email', async () => {
    for (const outcome of LOGIN_OUTCOMES) {
      await record(outcome);
    }

    const rows = await readRows();

    expect(rows).toEqual(
      LOGIN_OUTCOMES.map((outcome) => ({
        address: '203.0.113.7',
        at: expect.any(Date),
        email: outcome === 'unknown_email' ? null : 'ada@example.org',
        outcome,
        tenant_id: null,
        user_agent: 'Mozilla/5.0',
        user_id: outcome === 'unknown_email' ? null : USER,
      })),
    );
  });

  it('keeps no trace of what was typed as the email of an unknown email', async () => {
    await asApp((tx) =>
      recordLoginEvent({
        ...events,
        email: TYPED_PASSWORD,
        outcome: 'unknown_email',
        tx,
      }),
    );

    const rows = await readRows();

    expect(rows).toMatchObject([
      { email: null, outcome: 'unknown_email', user_id: null },
    ]);
    expect(JSON.stringify(rows)).not.toContain(TYPED_PASSWORD);
  });

  it('stores the tenant in lower case and an absent browser as null', async () => {
    await asApp((tx) =>
      recordLoginEvent({
        ...events,
        outcome: 'logout',
        tenantId: TENANT.toUpperCase(),
        tx,
        userAgent: null,
        userId: USER,
      }),
    );

    await expect(readRows()).resolves.toMatchObject([
      {
        address: null,
        email: null,
        tenant_id: TENANT,
        user_agent: null,
        user_id: USER,
      },
    ]);
  });

  it('sets the time by the database clock, whatever the app clock says', async () => {
    vi.useFakeTimers({
      now: new Date('2000-01-01T00:00:00Z'),
      toFake: ['Date'],
    });

    const before = await readDatabaseNow();
    await record('success');
    const after = await readDatabaseNow();
    const [row] = await readRows();

    expect(row?.at.getTime()).toBeGreaterThanOrEqual(before);
    expect(row?.at.getTime()).toBeLessThanOrEqual(after);
  });

  it('deletes only the rows older than 90 days by the database clock, while the app clock says they all are', async () => {
    await insertAged({ age: '91 days', label: 'a-91-days' });
    await insertAged({ age: '90 days 1 minute', label: 'b-90-days-1-minute' });
    await insertAged({ age: '89 days 23 hours', label: 'c-89-days-23-hours' });
    await insertAged({ age: '0 seconds', label: 'd-today' });
    vi.useFakeTimers({
      now: new Date('2100-01-01T00:00:00Z'),
      toFake: ['Date'],
    });

    await expect(
      asApp((tx) => deleteOldLoginEvents({ ...events, tx })),
    ).resolves.toBe(2);
    await expect(readLabels()).resolves.toEqual([
      'c-89-days-23-hours',
      'd-today',
    ]);
  });

  it('deletes by the number of days the app sets', async () => {
    await insertAged({ age: '31 days', label: 'a-31-days' });
    await insertAged({ age: '29 days', label: 'b-29-days' });

    await expect(
      asApp((tx) => deleteOldLoginEvents({ ...events, days: 30, tx })),
    ).resolves.toBe(1);
    await expect(readLabels()).resolves.toEqual(['b-29-days']);
    await expect(
      asApp((tx) => deleteOldLoginEvents({ ...events, days: 30, tx })),
    ).resolves.toBe(0);
  });

  it('has the documented table refuse an unknown email that names a person', async () => {
    await expect(
      getPool().query(
        `INSERT INTO ${SCHEMA}.${TABLE} (at, outcome, user_id) VALUES (statement_timestamp(), 'unknown_email', $1)`,
        [USER],
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it.each([
    {
      args: { table: 'missing' },
      error: PersistenceError,
      refused: 'a table that is not there',
    },
    {
      args: { tenantId: OTHER_TENANT },
      error: ForeignKeyViolationError,
      refused: 'a tenant the foreign key does not know',
    },
  ])('throws a $error.name for $refused', async ({ args, error }) => {
    await expect(
      asApp((tx) =>
        recordLoginEvent({ ...events, outcome: 'success', tx, ...args }),
      ),
    ).rejects.toBeInstanceOf(error);
  });
});
