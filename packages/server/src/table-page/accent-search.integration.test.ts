/**
 * A search that ignores accents, against a real Postgres. Only the server can say that its
 * `normalize` and `regexp_replace` take off the same accents as the JavaScript that strips
 * what a reader typed.
 */

import { stripAccents } from '@lcabrera/utils/strings/strip-accents.util';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import type { IgnoreAccents, TextFilter } from '../filters/filters.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

const OWNER = `accent_search_owner_${SUFFIX}`;

type Person = {
  readonly city: string;
  readonly id: number;
  readonly name: null | string;
};

const NAMES = [
  'María Peña',
  'María Peña'.normalize('NFD'),
  'MARIA PENA',
  'Jose',
  'José',
  'Ångström',
  'Øre',
];

const migration = () => `
CREATE SCHEMA app AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE app.people (id serial PRIMARY KEY, name text, city text NOT NULL);
RESET ROLE;`;

const toPeople = (ignoreAccents?: IgnoreAccents<keyof Person>) =>
  createTablePageReader<Person, 'id'>({
    ignoreAccents,
    primaryKey: 'id',
    target: {
      allowedColumns: ['city', 'id', 'name'],
      schema: 'app',
      table: 'people',
    },
  });

type FindArgs = {
  readonly ignoreAccents?: boolean;
  readonly operator: TextFilter['operator'];
  readonly value: string;
};

const find = async ({ ignoreAccents = true, operator, value }: FindArgs) => {
  const response = await toPeople(ignoreAccents).source.fetchPage({
    effectiveSorting: [{ columnKey: 'id', direction: 'asc' }],
    filters: { name: { operator, type: 'text', value } },
  });
  const { data, total } = response as {
    readonly data: readonly Person[];
    readonly total: number;
  };

  return { ids: data.map(({ id }) => id), total };
};

requireDatabaseUnderCi('accent search');

describe.runIf(DATABASE_URL)('a search that ignores accents', () => {
  useScratchDatabase({
    migration,
    name: `server_accent_search_${SUFFIX}`,
    owner: OWNER,
    roles: [],
  });

  beforeAll(async () => {
    await getPool().query(
      `INSERT INTO app.people (name, city)
       SELECT name, CASE name WHEN 'José' THEN 'Cali' ELSE 'Bogotá' END FROM unnest($1::text[]) WITH ORDINALITY AS n (name, place)
       ORDER BY place`,
      [NAMES],
    );
    await getPool().query(
      "INSERT INTO app.people (name, city) VALUES (NULL, 'Bogota')",
    );
  });

  it.each([
    { ids: [1, 2, 3], operator: 'contains', value: 'maria' },
    { ids: [1, 2, 3], operator: 'contains', value: 'MARÍA' },
    { ids: [1, 2, 3], operator: 'startsWith', value: 'maría'.normalize('NFD') },
    { ids: [1, 2, 3], operator: 'endsWith', value: 'peña' },
    { ids: [4, 5, 6, 7], operator: 'notContains', value: 'pena' },
    { ids: [6], operator: 'contains', value: 'angstrom' },
    { ids: [], operator: 'contains', value: 'ore' },
    { ids: [5], operator: 'equals', value: 'José' },
  ] as const)(
    'finds and counts the same rows for $operator $value',
    async ({ ids, operator, value }) => {
      await expect(find({ operator, value })).resolves.toStrictEqual({
        ids,
        total: ids.length,
      });
    },
  );

  it('keeps the accents when the reader does not ignore them', async () => {
    await expect(
      find({ ignoreAccents: false, operator: 'contains', value: 'jose' }),
    ).resolves.toStrictEqual({ ids: [4], total: 1 });
  });

  it('takes off the same accents as the helper for what is typed', async () => {
    const { rows } = await getPool().query<{ readonly plain: string }>(
      String.raw`SELECT regexp_replace(normalize(name, NFD), '[\u0300-\u036f]', '', 'g') AS plain
        FROM app.people WHERE name IS NOT NULL ORDER BY id`,
    );

    expect(rows.map(({ plain }) => plain)).toStrictEqual(
      NAMES.map((name) => stripAccents(name)),
    );
  });

  it.each([
    { cities: ['Bogotá', 'Cali'], ignoreAccents: true },
    { cities: ['Bogotá'], ignoreAccents: false },
  ])(
    'groups the rows it finds with ignoreAccents $ignoreAccents',
    async ({ cities, ignoreAccents }) => {
      const response = await toPeople(ignoreAccents).source.fetchPage({
        effectiveSorting: [{ columnKey: 'city', direction: 'asc' }],
        filters: {
          name: { operator: 'contains', type: 'text', value: 'jose' },
        },
        grouping: {
          aggregates: [{ columnKey: 'id', fn: 'count' }],
          keys: ['city'],
          mode: 'flat',
          periods: {},
        },
      });
      const text = JSON.stringify(response.data);

      expect(response.data).toHaveLength(cities.length);
      expect(cities.filter((city) => !text.includes(city))).toStrictEqual([]);
    },
  );
});
