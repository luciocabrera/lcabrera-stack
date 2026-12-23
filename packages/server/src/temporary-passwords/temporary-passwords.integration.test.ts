/**
 * The temporary-password functions against a real Postgres 18 or later: a try cap that
 * holds under parallel guesses, a single use and an expiry by the database clock are
 * claims a mocked client reports green on whether or not they hold. Each try opens a
 * connection of its own, so the guesses really are at the same time, and closes it before
 * the scratch database is dropped.
 */

import { Client } from 'pg';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { TemporaryPasswordId } from './temporary-passwords.types.ts';

import { toAuditFunctionSql } from '../audit/to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from '../audit/to-audit-log-table-sql.util.ts';
import { toAuditTriggerSql } from '../audit/to-audit-trigger-sql.util.ts';
import { hashSecret } from '../crypto/hash-secret.util.ts';
import { isSecretHashValid } from '../crypto/is-secret-hash-valid.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import {
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toLoginTemporaryPasswordsSql } from '../tenancy/to-login-temporary-passwords-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { consumeTemporaryPassword } from './consume-temporary-password.util.ts';
import { countTemporaryPasswordFailure } from './count-temporary-password-failure.util.ts';
import { createTemporaryPassword } from './create-temporary-password.util.ts';
import { findTemporaryPassword } from './find-temporary-password.util.ts';

const SCRATCH = `server_temporary_passwords_1826_${SUFFIX}`;
const OWNER = `temporary_passwords_owner_${SUFFIX}`;
const APP = `temporary_passwords_app_${SUFFIX}`;
const SCHEMA = 'app';
const TABLE = 'temporary_passwords';
const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';
const USER_2 = '0198c0de-0000-7000-8000-000000000002';
const HOURS_48 = 48 * 60 * 60 * 1000;
const PARALLEL_TRIES = 10;

const passwords = { schema: SCHEMA, table: TABLE };

const migration = () => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.${TABLE} (
  ${TENANT_ID_COLUMN_SQL},
  id uuid NOT NULL DEFAULT uuidv7(),
  user_id uuid NOT NULL,
  secret_hash text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('first', 'reset')),
  expires_at timestamptz NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0,
  used_at timestamptz,
  PRIMARY KEY (tenant_id, id)
);
CREATE INDEX ON ${SCHEMA}.${TABLE} (user_id);
${toRowSecuritySql({ schema: SCHEMA, table: TABLE })}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: [TABLE] })}
SET ROLE ${OWNER};
${toLoginTemporaryPasswordsSql({ role: APP, schema: SCHEMA, table: TABLE })}
${toAuditLogTableSql({ role: APP, schema: SCHEMA })}
${toAuditFunctionSql({ schema: SCHEMA })}
${toAuditTriggerSql({ key: ['tenant_id', 'id'], redact: ['secret_hash'], schema: SCHEMA, table: TABLE })}
RESET ROLE;`;

const toScratchUrl = () => {
  const url = new URL(String(DATABASE_URL));
  url.pathname = `/${SCRATCH}`;

  return url.href;
};

type AsAppArgs<TResult> = {
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenant?: string;
};

const asApp = async <TResult>({ run, tenant = '' }: AsAppArgs<TResult>) => {
  const client = new Client({ connectionString: toScratchUrl() });
  await client.connect();

  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('role', $1, true)", [APP]);
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [
      tenant,
    ]);
    const result = await run(client);
    await client.query('COMMIT');

    return result;
  } finally {
    await client.end();
  }
};

type IssueArgs = {
  readonly lifetimeSeconds?: number;
  readonly tenant?: string;
};

const issue = ({ lifetimeSeconds, tenant = TENANT_A }: IssueArgs = {}) =>
  asApp({
    run: (tx) =>
      createTemporaryPassword({
        ...passwords,
        lifetimeSeconds,
        purpose: 'first',
        tx,
        userId: USER_1,
      }),
    tenant,
  });

type FindArgs = {
  readonly password: string;
  readonly userId?: string;
};

const find = ({ password, userId = USER_1 }: FindArgs) =>
  asApp({
    run: (tx) =>
      findTemporaryPassword({ password, schema: SCHEMA, tx, userId }),
  });

type RowArgs = {
  readonly id: TemporaryPasswordId;
  readonly tenant?: string;
};

const consume = ({ id, tenant = TENANT_A }: RowArgs) =>
  asApp({
    run: (tx) => consumeTemporaryPassword({ ...passwords, id, tx }),
    tenant,
  });

const countFailure = ({ id, tenant = TENANT_A }: RowArgs) =>
  asApp({
    run: (tx) => countTemporaryPasswordFailure({ ...passwords, id, tx }),
    tenant,
  });

const expectFourWrongTries = async (id: TemporaryPasswordId) => {
  for (const attempt of [1, 2, 3, 4]) {
    await expect(countFailure({ id })).resolves.toBe(attempt);
  }
};

const expectRefused = async ({
  id,
  password,
}: {
  readonly id: TemporaryPasswordId;
  readonly password: string;
}) => {
  await expect(find({ password })).resolves.toEqual({
    candidates: [],
    match: undefined,
  });
  await expect(countFailure({ id })).resolves.toBeUndefined();
  await expect(consume({ id })).resolves.toBe(false);
};

const guessWrong = async (guess: string) => {
  const { candidates, match } = await find({ password: guess });

  return Promise.all(
    candidates
      .filter((candidate) => candidate !== match)
      .map((candidate) =>
        countFailure({ id: candidate.id, tenant: candidate.tenantId }),
      ),
  );
};

const readRow = async (id: TemporaryPasswordId) => {
  const { rows } = await getPool().query<{
    readonly failed_attempts: number;
    readonly secret_hash: string;
    readonly used_at: Date | null;
  }>(
    `SELECT failed_attempts, secret_hash, used_at FROM ${SCHEMA}.${TABLE} WHERE id = $1`,
    [id],
  );

  return rows[0];
};

const readDatabaseNow = async () => {
  const { rows } = await getPool().query<{ readonly now: Date }>(
    'SELECT statement_timestamp() AS now',
  );

  return rows[0]?.now.getTime() ?? Number.NaN;
};

const waitFor = (milliseconds: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

requireDatabaseUnderCi('temporary-password');

describe.runIf(DATABASE_URL)('temporary passwords in Postgres', () => {
  useScratchDatabase({ migration, name: SCRATCH, owner: OWNER, roles: [APP] });

  beforeEach(async () => {
    await getPool().query(`TRUNCATE ${SCHEMA}.${TABLE}, ${SCHEMA}.audit_log`);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores only a hash of the password, which the password opens', async () => {
    const created = await issue();
    const row = await readRow(created.id);

    expect(row?.secret_hash).not.toContain(created.password);
    expect(
      isSecretHashValid({
        secret: created.password,
        secretHash: String(row?.secret_hash),
      }),
    ).toBe(true);
  });

  it('finds the password across tenants, under the tenant it was made in', async () => {
    const created = await issue({ tenant: TENANT_B });

    await expect(find({ password: created.password })).resolves.toEqual({
      candidates: [
        expect.objectContaining({ id: created.id, tenantId: TENANT_B }),
      ],
      match: {
        expiresAt: created.expiresAt,
        failedAttempts: 0,
        id: created.id,
        purpose: 'first',
        tenantId: TENANT_B,
      },
    });
    await expect(
      find({ password: created.password, userId: USER_2 }),
    ).resolves.toEqual({
      candidates: [],
      match: undefined,
    });
  });

  it('checks only the newest rows of a person with more live rows than the login queue holds', async () => {
    const oldest = await issue({ lifetimeSeconds: 3600 });
    await getPool().query(
      `INSERT INTO ${SCHEMA}.${TABLE} (tenant_id, user_id, secret_hash, purpose, expires_at)
       SELECT $1, $2, $3, 'reset', statement_timestamp() + make_interval(hours => hour)
       FROM generate_series(2, 37) AS hour`,
      [TENANT_A, USER_1, hashSecret({ secret: 'filler-words-0000' })],
    );
    const newest = await Promise.all(
      [38, 39, 40].map((hours) => issue({ lifetimeSeconds: hours * 3600 })),
    );

    const latest = newest.at(-1);
    const found = await find({ password: String(latest?.password) });

    expect(found.match?.id).toBe(latest?.id);
    expect(found.candidates.map((candidate) => candidate.id)).toEqual(
      newest.toReversed().map((created) => created.id),
    );
    await expect(find({ password: oldest.password })).resolves.toMatchObject({
      match: undefined,
    });
  });

  it('leaves the right password refused after 10 wrong tries sent at once', async () => {
    const created = await issue();
    const guesses = Array.from(
      { length: PARALLEL_TRIES },
      (_guess, index) => `wrong-guess-${String(index).padStart(4, '0')}`,
    );

    const counted = await Promise.all(
      guesses.map((guess) => guessWrong(guess)),
    );

    const tries = counted.flat();

    expect(tries).toHaveLength(PARALLEL_TRIES);
    expect(
      tries
        .filter((count) => count !== undefined)
        .toSorted((left, right) => left - right),
    ).toEqual([1, 2, 3, 4, 5]);
    await expect(readRow(created.id)).resolves.toMatchObject({
      failed_attempts: 5,
      used_at: null,
    });
    await expectRefused(created);
  });

  it('uses a password up once, however many tries arrive at the same time', async () => {
    const created = await issue();
    const { match } = await find({ password: created.password });

    expect(match?.id).toBe(created.id);

    const used = await Promise.all(
      Array.from({ length: PARALLEL_TRIES }, () => consume({ id: created.id })),
    );

    expect(used.filter(Boolean)).toEqual([true]);
    await expectRefused(created);
  });

  it('uses a password up after four wrong tries and refuses it after five', async () => {
    const kept = await issue();
    const locked = await issue();

    await expectFourWrongTries(kept.id);
    await expectFourWrongTries(locked.id);

    await expect(countFailure({ id: locked.id })).resolves.toBe(5);
    await expect(countFailure({ id: locked.id })).resolves.toBeUndefined();
    await expect(consume({ id: locked.id })).resolves.toBe(false);
    await expect(consume({ id: kept.id })).resolves.toBe(true);
  });

  it('sets the end by the database clock, 48 hours on, whatever the app clock says', async () => {
    vi.useFakeTimers({
      now: new Date('2000-01-01T00:00:00Z'),
      toFake: ['Date'],
    });

    const before = await readDatabaseNow();
    const created = await issue();
    const after = await readDatabaseNow();

    expect(created.expiresAt.getTime()).toBeGreaterThanOrEqual(
      before + HOURS_48,
    );
    expect(created.expiresAt.getTime()).toBeLessThanOrEqual(after + HOURS_48);

    vi.setSystemTime(new Date('2100-01-01T00:00:00Z'));

    await expect(consume({ id: created.id })).resolves.toBe(true);
  });

  it('refuses a password past its end by the database clock, while the app clock says it is still on', async () => {
    vi.useFakeTimers({
      now: new Date('2000-01-01T00:00:00Z'),
      toFake: ['Date'],
    });

    const created = await issue({ lifetimeSeconds: 1 });
    const { match } = await find({ password: created.password });

    expect(match?.id).toBe(created.id);

    await waitFor(1100);

    await expectRefused(created);
  });

  it('counts and uses up a password only under the tenant it belongs to', async () => {
    const created = await issue({ tenant: TENANT_A });

    await expect(
      countFailure({ id: created.id, tenant: TENANT_B }),
    ).resolves.toBeUndefined();
    await expect(consume({ id: created.id, tenant: TENANT_B })).resolves.toBe(
      false,
    );
    await expect(readRow(created.id)).resolves.toMatchObject({
      failed_attempts: 0,
      used_at: null,
    });
  });

  it('keeps the hash and the password out of the change log', async () => {
    const created = await issue();
    const row = await readRow(created.id);
    await countFailure({ id: created.id });
    await consume({ id: created.id });

    const { rows } = await getPool().query<{
      readonly action: string;
      readonly changes: Readonly<Record<string, unknown>>;
    }>(
      `SELECT action, changes FROM ${SCHEMA}.audit_log WHERE table_name = $1 ORDER BY at, id`,
      [TABLE],
    );
    const logged = JSON.stringify(rows);

    expect(rows.map((entry) => entry.action)).toEqual([
      'insert',
      'update',
      'update',
    ]);
    expect(rows[0]?.changes).toHaveProperty('secret_hash', null);
    expect(logged).not.toContain(String(row?.secret_hash));
    expect(logged).not.toContain(created.password);
  });
});
