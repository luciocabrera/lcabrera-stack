/**
 * What a foreign key's refusal arrives as, against a real Postgres 18 or later: only the
 * server says which SQLSTATE it gives each kind. The scratch database comes from
 * `testing/scratchDatabase.service.ts`.
 */

import { describe, expect, it } from 'vite-plus/test';

import { deleteRows } from '../db/delete-rows.util.ts';
import { updateRows } from '../db/update-rows.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { ForeignKeyViolationError } from './foreign-key-violation.error.ts';

const PARENTS = { schema: 'app', table: 'parents' };

const toMigrationSql = () => `
  CREATE SCHEMA app;
  CREATE TABLE app.parents (id integer PRIMARY KEY);
  CREATE TABLE app.restricted (
    parent_id integer CONSTRAINT restricted_parent_fkey
      REFERENCES app.parents ON DELETE RESTRICT ON UPDATE RESTRICT
  );
  CREATE TABLE app.unspecified (
    parent_id integer CONSTRAINT unspecified_parent_fkey REFERENCES app.parents
  );
  INSERT INTO app.parents VALUES (1), (2);
  INSERT INTO app.restricted VALUES (1);
  INSERT INTO app.unspecified VALUES (2);
`;

requireDatabaseUnderCi('foreign key refusal');

describe.runIf(DATABASE_URL)('a foreign key refusal in Postgres', () => {
  useScratchDatabase({
    migration: toMigrationSql,
    name: `server_refusals_${SUFFIX}`,
    owner: `refusals_owner_${SUFFIX}`,
    roles: [],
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
