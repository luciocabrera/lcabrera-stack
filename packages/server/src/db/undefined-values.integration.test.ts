/**
 * What a value of `undefined` writes, against a real Postgres: the builders keep its
 * column and the driver sends NULL, and only the stored row shows that both held.
 * SERVER_TEST_DATABASE_URL names any database on a scratch server; the suite works in a
 * schema of its own there and drops it afterwards. Unset, it skips locally and fails
 * under CI.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import type { RowValues } from './db.types.ts';

import { closePool, getPool } from './get-pool.util.ts';
import { insertRow } from './insert-row.util.ts';
import { updateRows } from './update-rows.util.ts';

const DATABASE_URL = process.env.SERVER_TEST_DATABASE_URL;
const IS_CI = !['', '0', 'false'].includes(process.env.CI ?? '');
const SCHEMA = `server_undefined_${String(process.pid)}_${String(Date.now())}`;
const TARGET = { schema: SCHEMA, table: 'notes' };

type NoteRow = {
  readonly body: null | string;
  readonly id: number;
  readonly priority: null | string;
};

if (!DATABASE_URL && !IS_CI) {
  process.stderr.write(
    'Skipping the Postgres undefined value tests: SERVER_TEST_DATABASE_URL is unset.\n',
  );
}

it.runIf(IS_CI)('has a database for the undefined value tests under CI', () => {
  expect(
    DATABASE_URL,
    'SERVER_TEST_DATABASE_URL must be set under CI',
  ).toBeTruthy();
});

describe.runIf(DATABASE_URL)('an undefined value in Postgres', () => {
  beforeAll(async () => {
    const url = new URL(String(DATABASE_URL));
    const poolEnv = {
      DB_HOST: url.hostname,
      DB_NAME: decodeURIComponent(url.pathname.slice(1)),
      DB_PASSWORD: decodeURIComponent(url.password) || 'unused',
      DB_PORT: url.port || '5432',
      DB_USER: decodeURIComponent(url.username),
    };

    for (const [name, value] of Object.entries(poolEnv)) {
      vi.stubEnv(name, value);
    }
    await getPool().query(`
      CREATE SCHEMA ${SCHEMA};
      CREATE TABLE ${SCHEMA}.notes (
        id integer PRIMARY KEY,
        body text,
        priority text DEFAULT 'normal'
      );
    `);
  });

  afterAll(async () => {
    await getPool().query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    await closePool();
    vi.unstubAllEnvs();
  });

  it('inserts NULL, also over a default, and a missing key takes the default', async () => {
    const written: RowValues<NoteRow> = {
      body: undefined,
      id: 1,
      priority: undefined,
    };

    await expect(
      insertRow<NoteRow>({ ...TARGET, values: written }),
    ).resolves.toEqual([{ body: null, id: 1, priority: null }]);
    await expect(
      insertRow<NoteRow>({ ...TARGET, values: { id: 2 } }),
    ).resolves.toEqual([{ body: null, id: 2, priority: 'normal' }]);
  });

  it('clears a column on update, and leaves a missing key alone', async () => {
    await insertRow({
      ...TARGET,
      values: { body: 'text', id: 3, priority: 'high' },
    });

    await expect(
      updateRows<NoteRow>({
        ...TARGET,
        filters: [{ column: 'id', operator: 'eq', value: 3 }],
        values: { body: undefined },
      }),
    ).resolves.toEqual([{ body: null, id: 3, priority: 'high' }]);
  });
});
