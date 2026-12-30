/**
 * Sorting a page by a list of codes or by a collation, against a real Postgres. Only the
 * server can say that a page read from a cursor goes on where the last one stopped, so
 * every order here is read whole and again page by page, and the two have to agree.
 */

import { beforeAll, describe, expect, it } from 'vite-plus/test';

import type { TableSortOrders } from './create-table-page-reader.util.ts';
import type { TableEmptyValues } from './table-page.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { withTransaction } from '../db/with-transaction.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

const OWNER = `sort_orders_owner_${SUFFIX}`;

type Visit = {
  readonly id: number;
  readonly level: null | number;
  readonly name: null | string;
  readonly stage: null | string;
  readonly status: null | string;
};

const migration = () => `
CREATE SCHEMA app AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TYPE app.stage AS ENUM ('first', 'second', 'third');
CREATE TABLE app.visits (
  id serial PRIMARY KEY,
  name text,
  status text,
  stage app.stage,
  level integer
);
RESET ROLE;`;

const TARGET = {
  allowedColumns: ['id', 'level', 'name', 'stage', 'status'],
  schema: 'app',
  table: 'visits',
};

const toVisits = (emptyValues?: TableEmptyValues<keyof Visit>) =>
  createTablePageReader<Visit, 'id'>({
    emptyValues,
    primaryKey: 'id',
    target: TARGET,
  });

const visits = toVisits();

type ReadArgs = {
  readonly column: keyof Visit;
  readonly direction: 'asc' | 'desc';
  readonly emptyValues?: TableEmptyValues<keyof Visit>;
  readonly sortOrders: TableSortOrders<keyof Visit>;
};

const readPage = async ({
  column,
  cursor,
  direction,
  emptyValues,
  limit,
  sortOrders,
}: ReadArgs & {
  readonly cursor?: readonly unknown[];
  readonly limit: number;
}) => {
  const { data } = await toVisits(emptyValues)
    .withSortOrders(sortOrders)
    .selectPage({
      cursor,
      filters: [{ column: 'id', operator: 'gt', value: 0 }],
      includeTotal: false,
      limit,
      offset: 0,
      sort: [
        { column, direction },
        { column: 'id', direction: 'asc' },
      ],
    });

  return data as readonly Visit[];
};

const readWhole = async (args: ReadArgs) => readPage({ ...args, limit: 100 });

const readByPage = async (args: ReadArgs) => {
  const rows: Visit[] = [];
  let page = await readPage({ ...args, limit: 1 });

  while (page.length > 0 && rows.length < 100) {
    rows.push(...page);
    const last = page.at(-1);
    page = await readPage({
      ...args,
      cursor: [last?.[args.column], last?.id],
      limit: 2,
    });
  }

  return rows;
};

const BY_CODE: TableSortOrders<keyof Visit> = {
  level: { codes: ['3', '1'] },
  stage: { codes: ['third', 'first'] },
  status: { codes: ['new', 'busy', 'done'] },
};

const EMPTY = 'null';

const readNames = async (collation: string) => {
  const rows = await readWhole({
    column: 'name',
    direction: 'asc',
    sortOrders: { name: { collation } },
  });

  return rows.map(({ name }) => String(name));
};

requireDatabaseUnderCi('sort order');

describe.runIf(DATABASE_URL)('a page sorted by its own order', () => {
  useScratchDatabase({
    migration,
    name: `server_sort_orders_${SUFFIX}`,
    owner: OWNER,
    roles: [],
  });

  beforeAll(async () => {
    await getPool().query(`
      INSERT INTO app.visits (name, status, stage, level) VALUES
        ('Zoe', 'done', 'first', 1),
        ('Ángel', 'archived', 'second', 2),
        (NULL, NULL, NULL, NULL),
        ('Ana', 'new', 'third', 3),
        ('ana', 'busy', 'third', 1),
        ('Óscar', 'new', 'second', 9),
        (NULL, 'lost', NULL, 3),
        ('Olga', NULL, 'first', NULL);
    `);
  });

  it('follows the codes, then the others, then the empty ones', async () => {
    const rows = await readWhole({
      column: 'status',
      direction: 'asc',
      sortOrders: BY_CODE,
    });

    expect(rows.map(({ status }) => String(status))).toStrictEqual([
      'new',
      'new',
      'busy',
      'done',
      'archived',
      'lost',
      EMPTY,
      EMPTY,
    ]);
  });

  it('turns the groups around when descending', async () => {
    const rows = await readWhole({
      column: 'status',
      direction: 'desc',
      sortOrders: BY_CODE,
    });

    expect(rows.map(({ status }) => String(status))).toStrictEqual([
      EMPTY,
      EMPTY,
      'archived',
      'lost',
      'done',
      'busy',
      'new',
      'new',
    ]);
  });

  it('puts accented names where the language does', async () => {
    await expect(readNames('es-x-icu')).resolves.toStrictEqual([
      'ana',
      'Ana',
      'Ángel',
      'Olga',
      'Óscar',
      'Zoe',
      EMPTY,
      EMPTY,
    ]);
    await expect(readNames('C')).resolves.toStrictEqual([
      'Ana',
      'Olga',
      'Zoe',
      'ana',
      'Ángel',
      'Óscar',
      EMPTY,
      EMPTY,
    ]);
  });

  it.each([
    { column: 'status', sortOrders: BY_CODE },
    { column: 'stage', sortOrders: BY_CODE },
    { column: 'level', sortOrders: BY_CODE },
    { column: 'status', sortOrders: { status: { codes: [] } } },
    { column: 'name', sortOrders: { name: { collation: 'es-x-icu' } } },
    { column: 'name', sortOrders: { name: { collation: 'C' } } },
    { column: 'status', sortOrders: {} },
  ] as const)(
    'reads the same rows page by page as at once: $column with $sortOrders',
    async (args) => {
      const ascending = { ...args, direction: 'asc' } as const;
      const descending = { ...args, direction: 'desc' } as const;

      await expect(readByPage(ascending)).resolves.toStrictEqual(
        await readWhole(ascending),
      );
      await expect(readByPage(descending)).resolves.toStrictEqual(
        await readWhole(descending),
      );
    },
  );

  describe.each([
    { emptyValues: { others: 'last' }, end: 'last' },
    { emptyValues: { others: 'first' }, end: 'first' },
  ] as const)('with empty values $end', ({ emptyValues, end }) => {
    it.each([
      { column: 'level', sortOrders: {} },
      { column: 'name', sortOrders: { name: { collation: 'es-x-icu' } } },
      { column: 'status', sortOrders: BY_CODE },
    ] as const)(
      'puts them there in both directions, page by page too: $column',
      async (args) => {
        const readEmpty = async (direction: 'asc' | 'desc') => {
          const read = { ...args, direction, emptyValues };
          const rows = await readWhole(read);

          await expect(readByPage(read)).resolves.toStrictEqual(rows);

          return rows.map((row) => row[args.column] === null);
        };
        const isLast = end === 'last';
        const expected = [
          ...Array.from({ length: isLast ? 6 : 2 }, () => !isLast),
          ...Array.from({ length: isLast ? 2 : 6 }, () => isLast),
        ];

        await expect(readEmpty('asc')).resolves.toStrictEqual(expected);
        await expect(readEmpty('desc')).resolves.toStrictEqual(expected);
      },
    );
  });

  it('keeps the order inside a transaction', async () => {
    const { data } = await withTransaction({
      run: async (tx) =>
        visits
          .withSortOrders(BY_CODE)
          .inTransaction({ tx })
          .selectPage({
            filters: [],
            includeTotal: true,
            limit: 1,
            offset: 0,
            sort: [
              { column: 'status', direction: 'asc' },
              { column: 'id', direction: 'asc' },
            ],
          }),
    });

    expect(data).toMatchObject([{ name: 'Ana', status: 'new' }]);
  });
});
