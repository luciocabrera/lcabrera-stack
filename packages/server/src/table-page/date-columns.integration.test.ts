/**
 * A `date` column through the table-page reader, against a real Postgres: the driver turns a
 * `date` into midnight in the zone of this process, so the reads run once in a process zone
 * ahead of UTC and once behind it, and must give the stored day in both.
 */

import { encodeDrillGroup } from '@lcabrera/api/olap/encode-drill-group.util';
import { OLAP_DRILL_GROUP_PARAM } from '@lcabrera/api/olap/olap.constants';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TablePageGroupRow } from './table-page.types.ts';

import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

type Visit = {
  readonly id: number;
  readonly seen_at: Date;
  readonly seen_on: string;
};

const SCHEMA = 'app';

const INITIAL_ZONE = process.env.TZ;

const migration = () => `
CREATE SCHEMA ${SCHEMA};
CREATE TABLE ${SCHEMA}.visits (
  id serial PRIMARY KEY,
  seen_at timestamptz NOT NULL,
  seen_on date
);
INSERT INTO ${SCHEMA}.visits (seen_at, seen_on) VALUES
  ('2026-03-05 10:00:00+00', '2026-03-05'),
  ('2026-03-05 11:00:00+00', '2026-03-05'),
  ('2026-03-06 10:00:00+00', '2026-03-06'),
  ('2026-03-07 10:00:00+00', NULL);`;

const visits = createTablePageReader<Visit, 'id'>({
  primaryKey: 'id',
  target: {
    allowedColumns: ['id', 'seen_at', 'seen_on'],
    schema: SCHEMA,
    table: 'visits',
  },
});

const readPage = async (params: Readonly<Record<string, string>>) => {
  const response = await visits.pageLoader({
    request: new Request(
      `http://localhost/visits/page?${new URLSearchParams(params).toString()}`,
    ),
  });

  return ((await response.json()) as { readonly data: readonly Visit[] }).data;
};

const readFirstPage = async (keys: readonly string[]) =>
  visits.source.fetchPage({
    effectiveSorting: [],
    filters: {},
    grouping: {
      aggregates: [
        { columnKey: 'seen_on', fn: 'min' },
        { columnKey: 'seen_on', fn: 'max' },
      ],
      keys,
      mode: 'flat',
      periods: {},
    },
  });

requireDatabaseUnderCi('date column');

afterEach(() => {
  vi.stubEnv('TZ', INITIAL_ZONE);
});

describe.runIf(DATABASE_URL)('a date column on a table page', () => {
  useScratchDatabase({
    migration,
    name: `server_date_columns_2266_${SUFFIX}`,
    owner: `date_columns_owner_${SUFFIX}`,
    roles: [],
  });

  describe.each(['Asia/Tokyo', 'America/New_York'])(
    'with the server in %s',
    (zone) => {
      it('sends the stored day on the first page and on a later one', async () => {
        vi.stubEnv('TZ', zone);

        const first = await readFirstPage([]);
        const later = await readPage({ limit: '2', skip: '2' });

        expect(first.data.map((row) => (row as Visit).seen_on)).toStrictEqual([
          '2026-03-05',
          '2026-03-05',
          '2026-03-06',
          null,
        ]);
        expect(later.map(({ seen_on }) => seen_on)).toStrictEqual([
          '2026-03-06',
          null,
        ]);
      });

      it('keeps a timestamptz a moment', async () => {
        vi.stubEnv('TZ', zone);

        const { data } = await readFirstPage([]);

        expect((data[0] as Visit).seen_at).toStrictEqual(
          new Date('2026-03-05T10:00:00Z'),
        );
      });

      it('goes on after the last row of a page sorted by day', async () => {
        vi.stubEnv('TZ', zone);

        const sort = JSON.stringify([
          { columnKey: 'seen_on', direction: 'asc' },
          { columnKey: 'id', direction: 'asc' },
        ]);
        const [first] = await readPage({ limit: '1', skip: '0', sort });
        const next = await readPage({
          cursor: JSON.stringify([first?.seen_on, first?.id]),
          limit: '2',
          skip: '1',
          sort,
        });

        expect(next.map(({ id }) => id)).toStrictEqual([2, 3]);
      });

      it('gives groups by day, their lowest and highest day, and the rows of one', async () => {
        vi.stubEnv('TZ', zone);

        const { data } = await readFirstPage(['seen_on']);
        const groups = data.map((row) => (row as TablePageGroupRow).tableGroup);
        const rows = await readPage({
          limit: '10',
          [OLAP_DRILL_GROUP_PARAM]: encodeDrillGroup({
            group: { isSubtotal: false, path: groups[0]?.path ?? [] },
            groupKeys: ['seen_on'],
          }),
          skip: '0',
        });

        expect(
          groups.map(({ aggregates, count, path }) => [
            path[0]?.label,
            count,
            ...aggregates.map(({ value }) => value),
          ]),
        ).toStrictEqual([
          ['2026-03-05', 2, '2026-03-05', '2026-03-05'],
          ['2026-03-06', 1, '2026-03-06', '2026-03-06'],
          ['(empty)', 1, null, null],
        ]);
        expect(rows.map(({ id }) => id)).toStrictEqual([1, 2]);
      });
    },
  );
});
