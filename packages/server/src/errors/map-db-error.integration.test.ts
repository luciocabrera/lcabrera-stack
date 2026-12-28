/**
 * What a foreign key's refusal arrives as, against a real Postgres 18 or later: only the
 * server says which SQLSTATE it gives each kind. SERVER_TEST_DATABASE_URL names any
 * database on a scratch server; the suite works in a schema of its own there and drops it
 * afterwards. Unset, it skips locally and fails under CI.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { deleteRows } from '../db/delete-rows.util.ts';
import { closePool, getPool } from '../db/get-pool.util.ts';
import { updateRows } from '../db/update-rows.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
} from '../testing/scratchDatabase.service.ts';
import { ForeignKeyViolationError } from './foreign-key-violation.error.ts';

const SCHEMA = `server_refusals_${String(process.pid)}_${String(Date.now())}`;
const PARENTS = { schema: SCHEMA, table: 'parents' };

requireDatabaseUnderCi('foreign key refusal');

describe.runIf(DATABASE_URL)('a foreign key refusal in Postgres', () => {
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
      CREATE TABLE ${SCHEMA}.parents (id integer PRIMARY KEY);
      CREATE TABLE ${SCHEMA}.restricted (
        parent_id integer CONSTRAINT restricted_parent_fkey
          REFERENCES ${SCHEMA}.parents ON DELETE RESTRICT ON UPDATE RESTRICT
      );
      CREATE TABLE ${SCHEMA}.unspecified (
        parent_id integer CONSTRAINT unspecified_parent_fkey
          REFERENCES ${SCHEMA}.parents
      );
      INSERT INTO ${SCHEMA}.parents VALUES (1), (2);
      INSERT INTO ${SCHEMA}.restricted VALUES (1);
      INSERT INTO ${SCHEMA}.unspecified VALUES (2);
    `);
  });

  afterAll(async () => {
    await getPool().query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    await closePool();
    vi.unstubAllEnvs();
  });

  it.each([
    {
      code: '23001',
      constraint: 'restricted_parent_fkey',
      id: 1,
      label: 'RESTRICT',
    },
    {
      code: '23503',
      constraint: 'unspecified_parent_fkey',
      id: 2,
      label: 'no action',
    },
  ])(
    'refuses deleting a parent under $label with $code, as a foreign-key violation',
    async ({ code, constraint, id }) => {
      const deleting = deleteRows({
        ...PARENTS,
        filters: [{ column: 'id', operator: 'eq', value: id }],
      });

      await expect(deleting).rejects.toThrow(ForeignKeyViolationError);
      await expect(deleting).rejects.toMatchObject({
        fields: { code, constraint },
      });
    },
  );

  it('refuses changing a key ON UPDATE RESTRICT protects with 23001, as a foreign-key violation', async () => {
    const updating = updateRows({
      ...PARENTS,
      filters: [{ column: 'id', operator: 'eq', value: 1 }],
      values: { id: 3 },
    });

    await expect(updating).rejects.toThrow(ForeignKeyViolationError);
    await expect(updating).rejects.toMatchObject({
      fields: { code: '23001', constraint: 'restricted_parent_fkey' },
    });
  });
});
