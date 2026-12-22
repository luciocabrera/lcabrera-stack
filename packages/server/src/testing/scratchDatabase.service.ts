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

const IS_CI = !['', '0', 'false'].includes(process.env.CI ?? '');

export const SUFFIX = `${String(process.pid)}_${String(Date.now())}`;

export const requireDatabaseUnderCi = (subject: string) => {
  if (!DATABASE_URL && !IS_CI) {
    process.stderr.write(
      `Skipping the Postgres ${subject} tests: SERVER_TEST_DATABASE_URL is unset.\n`,
    );
  }

  it.runIf(IS_CI)(`has a database for the ${subject} tests under CI`, () => {
    expect(
      DATABASE_URL,
      'SERVER_TEST_DATABASE_URL must be set under CI',
    ).toBeTruthy();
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
    await server.query(`CREATE DATABASE ${database}`);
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
    await server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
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

export const readBackendPid = async (tx: TransactionClient) => {
  const { rows } = await tx.query<{ readonly pid: number }>(
    'SELECT pg_backend_pid() AS pid',
  );

  return rows[0]?.pid;
};
