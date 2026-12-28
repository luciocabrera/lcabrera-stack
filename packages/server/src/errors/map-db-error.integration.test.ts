/**
 * What a foreign key's refusal arrives as, against a real Postgres 18 or later: only the
 * server says which SQLSTATE it gives each kind. The scratch database comes from
 * `testing/scratchDatabase.service.ts`.
 */

import { describe, expect, it } from 'vite-plus/test';

import { deleteRows } from '../db/delete-rows.util.ts';
import { insertRow } from '../db/insert-row.util.ts';
import { updateRows } from '../db/update-rows.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { ForeignKeyViolationError } from './foreign-key-violation.error.ts';
import { toSerializableDbError } from './to-serializable-db-error.util.ts';

const PARENTS = { schema: 'app', table: 'parents' };
const MIDDLE = { schema: 'app', table: 'middle' };
const MESSAGE = 'This change was refused to keep linked records consistent.';

const toRefusal = async (writing: Promise<unknown>) => {
  try {
    await writing;
  } catch (error) {
    return error;
  }

  throw new Error('Postgres accepted a write its foreign key should refuse.');
};

type DeleteByIdArgs = {
  readonly id: number;
  readonly target: { readonly schema: string; readonly table: string };
};

const deleteById = ({ id, target }: DeleteByIdArgs) =>
  deleteRows({
    ...target,
    filters: [{ column: 'id', operator: 'eq', value: id }],
  });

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
  CREATE TABLE app.middle (
    id integer PRIMARY KEY,
    parent_id integer CONSTRAINT middle_parent_fkey REFERENCES app.parents
  );
  CREATE TABLE app.leaves (
    middle_id integer CONSTRAINT leaves_middle_fkey REFERENCES app.middle
  );
  INSERT INTO app.parents VALUES (1), (2), (4);
  INSERT INTO app.restricted VALUES (1);
  INSERT INTO app.unspecified VALUES (2);
  INSERT INTO app.middle VALUES (1, 4);
  INSERT INTO app.leaves VALUES (1);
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
      const deleting = deleteById({ id, target: PARENTS });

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

  it.each([
    {
      code: '23503',
      label: 'an insert that names a missing parent',
      write: () =>
        insertRow({
          schema: 'app',
          table: 'unspecified',
          values: { parent_id: 9 },
        }),
    },
    {
      code: '23503',
      label: 'a delete refused under no action',
      write: () => deleteById({ id: 2, target: PARENTS }),
    },
    {
      code: '23001',
      label: 'a delete refused under RESTRICT',
      write: () => deleteById({ id: 1, target: PARENTS }),
    },
  ])(
    'gives a client the same sentence for $label, true of either direction',
    async ({ code, write }) => {
      const refusal = await toRefusal(write());

      expect(toSerializableDbError(refusal)).toStrictEqual({
        code,
        kind: 'db-failed',
        message: MESSAGE,
      });
    },
  );

  it('names one foreign key with the same fields whichever direction it refused', async () => {
    const inserting = await toRefusal(
      insertRow({ ...MIDDLE, values: { id: 2, parent_id: 9 } }),
    );
    const deleting = await toRefusal(deleteById({ id: 4, target: PARENTS }));

    const fields = {
      code: '23503',
      column: undefined,
      constraint: 'middle_parent_fkey',
    };

    expect(inserting).toHaveProperty('fields', fields);
    expect(deleting).toHaveProperty('fields', fields);
  });

  it('names the key that refused on a table that has a foreign key and is referenced by another', async () => {
    await expect(
      insertRow({ ...MIDDLE, values: { id: 2, parent_id: 9 } }),
    ).rejects.toMatchObject({
      fields: { constraint: 'middle_parent_fkey' },
    });
    await expect(deleteById({ id: 1, target: MIDDLE })).rejects.toMatchObject({
      fields: { constraint: 'leaves_middle_fkey' },
    });
  });
});
