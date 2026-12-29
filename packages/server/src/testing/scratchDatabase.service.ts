/**
 * A scratch database for a suite that runs generated SQL against a real Postgres 18 or
 * later, as an owner role and an app role. SERVER_TEST_DATABASE_URL names any database on
 * a scratch server, with a superuser. The suite gets a database and roles of its own and
 * drops them afterwards. Unset, it skips locally and fails under CI.
 */

import { Client } from 'pg';
import { afterAll, beforeAll, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { closePool, getPool } from '../db/get-pool.util.ts';
import { withTransaction } from '../db/with-transaction.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';

export const DATABASE_URL = process.env.SERVER_TEST_DATABASE_URL;

export const SUFFIX = `${String(process.pid)}_${String(Date.now())}`;

type ToDatabaseGateArgs = {
  readonly ci?: string;
  readonly subject: string;
  readonly url?: string;
};

export const toDatabaseGate = ({
  ci = '',
  subject,
  url,
}: ToDatabaseGateArgs) => {
  const isCi = !['', '0', 'false'].includes(ci);

  return {
    ciFailure: 'SERVER_TEST_DATABASE_URL must be set under CI',
    ciTitle: `has a database for the ${subject} tests under CI`,
    isCi,
    skipNote:
      url || isCi
        ? ''
        : `Skipping the Postgres ${subject} tests: SERVER_TEST_DATABASE_URL is unset.\n`,
  };
};

export const requireDatabaseUnderCi = (subject: string) => {
  const gate = toDatabaseGate({
    ci: process.env.CI,
    subject,
    url: DATABASE_URL,
  });

  process.stderr.write(gate.skipNote);

  it.runIf(gate.isCi)(gate.ciTitle, () => {
    expect(DATABASE_URL, gate.ciFailure).toBeTruthy();
  });
};

type UseScratchDatabaseArgs = {
  readonly migration: () => string;
  readonly name: string;
  readonly owner: string;
  readonly roles: readonly string[];
};

export const useScratchDatabase = ({
  migration,
  name,
  owner,
  roles,
}: UseScratchDatabaseArgs) => {
  const server = new Client({ connectionString: DATABASE_URL });
  const database = toSafeName(name);
  const ownerRole = toSafeName(owner);
  const droppedRoles = [...roles, owner].map((role) => toSafeName(role));

  beforeAll(async () => {
    const url = new URL(String(DATABASE_URL));
    const scratchEnv = {
      DB_HOST: url.hostname,
      DB_NAME: name,
      DB_PASSWORD: decodeURIComponent(url.password) || 'unused',
      DB_POOL_MAX: '1',
      DB_PORT: url.port || '5432',
      DB_USER: decodeURIComponent(url.username),
    };

    await server.connect();
    // fallow-ignore-next-line security-sink -- false positive, case FP-0003: the database name is checked and quoted by toSafeName, and CREATE DATABASE takes no bind parameter
    await server.query(`CREATE DATABASE ${database}`);
    // fallow-ignore-next-line security-sink -- false positive, case FP-0004: the role name is checked and quoted by toSafeName, and CREATE ROLE takes no bind parameter
    await server.query(
      `CREATE ROLE ${ownerRole} NOLOGIN NOSUPERUSER BYPASSRLS`,
    );

    for (const [variable, value] of Object.entries(scratchEnv)) {
      vi.stubEnv(variable, value);
    }

    await getPool().query(migration());
  });

  afterAll(async () => {
    await closePool();
    vi.unstubAllEnvs();
    // fallow-ignore-next-line security-sink -- false positive, case FP-0005: the database name is checked and quoted by toSafeName, and DROP DATABASE takes no bind parameter
    await server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
    // fallow-ignore-next-line security-sink -- false positive, case FP-0006: each role name is checked and quoted by toSafeName, and DROP ROLE takes no bind parameter
    await server.query(`DROP ROLE IF EXISTS ${droppedRoles.join(', ')}`);

    await server.end();
  });
};

type RunAsRoleArgs<TResult> = {
  readonly role: string;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly settings?: Readonly<Record<string, string>>;
};

export const runAsRole = <TResult>({
  role,
  run,
  settings = {},
}: RunAsRoleArgs<TResult>) =>
  withTransaction({
    run: async (tx) => {
      await tx.query("SELECT set_config('role', $1, true)", [role]);

      for (const [setting, value] of Object.entries(settings)) {
        await tx.query('SELECT set_config($1, $2, true)', [setting, value]);
      }

      return run(tx);
    },
  });

export const toRefusal = async (writing: Promise<unknown>) => {
  try {
    await writing;
  } catch (error) {
    return error;
  }

  throw new Error('Postgres accepted a write it should refuse.');
};

export const readBackendPid = async (tx: TransactionClient) => {
  const { rows } = await tx.query<{ readonly pid: number }>(
    'SELECT pg_backend_pid() AS pid',
  );

  return rows[0]?.pid;
};
