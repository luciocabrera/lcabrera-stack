/**
 * Date filters through the table-page reader, against a real Postgres: which rows a bound
 * selects depends on how the server casts it, to a `timestamptz` in the session's zone or to
 * a `date`, so the calendar-day claim is only checked here. Each read runs in a transaction
 * that sets the session zone, so the result does not depend on the server's own setting.
 */

import { describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { QueryFilter } from '../db/query-builder/query-builder.types.ts';
import type { DateFilter } from '../filters/filters.types.ts';

import { withTransaction } from '../db/with-transaction.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

type Event = {
  readonly id: number;
  readonly label: string;
};

type InSessionZoneArgs<TResult> = {
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly sessionZone: string;
};

type ReadArgs = {
  readonly column: string;
  readonly filter: Omit<DateFilter, 'type'>;
  readonly sessionZone: string;
  readonly timeZones?: Readonly<Record<string, string>>;
};

const SCHEMA = 'app';

const migration = () => `
CREATE SCHEMA ${SCHEMA};
CREATE TABLE ${SCHEMA}.events (
  id serial PRIMARY KEY,
  label text NOT NULL,
  starts_at timestamptz NOT NULL,
  starts_on date NOT NULL
);
INSERT INTO ${SCHEMA}.events (label, starts_at, starts_on) VALUES
  ('a1', '2026-12-26 00:30:00+01', '2026-12-26'),
  ('a2', '2026-12-26 10:00:00+01', '2026-12-26'),
  ('a3', '2026-12-26 23:30:00+01', '2026-12-26'),
  ('b1', '2026-12-27 00:30:00+01', '2026-12-27'),
  ('b2', '2026-12-27 10:00:00+01', '2026-12-27'),
  ('b3', '2026-12-27 23:30:00+01', '2026-12-27');`;

const TARGET = {
  allowedColumns: ['id', 'label', 'starts_at', 'starts_on'],
  schema: SCHEMA,
  table: 'events',
};

const inSessionZone = async <TResult>({
  run,
  sessionZone,
}: InSessionZoneArgs<TResult>) =>
  withTransaction({
    run: async (tx) => {
      await tx.query("SELECT set_config('TimeZone', $1, true)", [sessionZone]);

      return run(tx);
    },
  });

const readPage = async ({ column, filter, sessionZone, timeZones }: ReadArgs) =>
  inSessionZone({
    run: async (tx) => {
      const reads = createTablePageReader<Event, 'id'>({
        primaryKey: 'id',
        target: TARGET,
        ...(timeZones !== undefined && { timeZones }),
      }).inTransaction({ tx });
      const filters: Readonly<Record<string, DateFilter>> = {
        [column]: { ...filter, type: 'date' },
      };
      const query = new URLSearchParams({
        filter: JSON.stringify(filters),
        limit: '10',
        skip: '0',
      });
      const response = await reads.pageLoader({
        request: new Request(
          `http://localhost/events/page?${query.toString()}`,
        ),
      });
      const page = (await response.json()) as {
        readonly data: readonly Event[];
        readonly total: number;
      };
      const grouped = await reads.source.fetchPage({
        effectiveSorting: [],
        filters,
        grouping: {
          aggregates: [{ columnKey: 'label', fn: 'count' }],
          keys: ['label'],
          mode: 'flat',
          periods: {},
        },
      });

      return {
        groups: grouped.total,
        labels: page.data.map(({ label }) => label),
        total: page.total,
      };
    },
    sessionZone,
  });

const readLabels = async (filters: readonly QueryFilter[]) =>
  inSessionZone({
    run: async (tx) => {
      const page = await createTablePageReader<Event, 'id'>({
        primaryKey: 'id',
        target: TARGET,
      })
        .inTransaction({ tx })
        .selectPage({
          filters,
          includeTotal: false,
          limit: 10,
          offset: 0,
          sort: [{ column: 'id', direction: 'asc' }],
        });

      return page.data.map((row) => (row as Event).label);
    },
    sessionZone: 'UTC',
  });

const counted = (labels: readonly string[]) => ({
  groups: labels.length,
  labels,
  total: labels.length,
});

requireDatabaseUnderCi('date filter');

describe.runIf(DATABASE_URL)('date filters on a table page', () => {
  useScratchDatabase({
    migration,
    name: `server_date_filters_2037_${SUFFIX}`,
    owner: `date_filters_owner_${SUFFIX}`,
    roles: [],
  });

  it.each<{
    readonly filter: ReadArgs['filter'];
    readonly labels: readonly string[];
  }>([
    {
      filter: { operator: 'equals', value: '2026-12-26' },
      labels: ['a2', 'a3', 'b1'],
    },
    {
      filter: { operator: 'after', value: '2026-12-26' },
      labels: ['b2', 'b3'],
    },
    { filter: { operator: 'before', value: '2026-12-26' }, labels: ['a1'] },
    {
      filter: {
        operator: 'between',
        value: '2026-12-26',
        value2: '2026-12-27',
      },
      labels: ['a2', 'a3', 'b1', 'b2', 'b3'],
    },
    {
      filter: { operator: 'onOrAfter', value: '2026-12-27' },
      labels: ['b2', 'b3'],
    },
    {
      filter: { operator: 'onOrBefore', value: '2026-12-26' },
      labels: ['a1', 'a2', 'a3', 'b1'],
    },
  ])(
    'reads, counts and groups the whole UTC days of $filter.operator on a timestamptz in a UTC session',
    async ({ filter, labels }) => {
      expect(
        await readPage({ column: 'starts_at', filter, sessionZone: 'UTC' }),
      ).toStrictEqual(counted(labels));
    },
  );

  it.each<{
    readonly filter: ReadArgs['filter'];
    readonly labels: readonly string[];
  }>([
    {
      filter: { operator: 'equals', value: '2026-12-26' },
      labels: ['a1', 'a2', 'a3'],
    },
    {
      filter: { operator: 'after', value: '2026-12-26' },
      labels: ['b1', 'b2', 'b3'],
    },
    { filter: { operator: 'before', value: '2026-12-26' }, labels: [] },
    {
      filter: {
        operator: 'between',
        value: '2026-12-26',
        value2: '2026-12-27',
      },
      labels: ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'],
    },
    {
      filter: { operator: 'onOrAfter', value: '2026-12-27' },
      labels: ['b1', 'b2', 'b3'],
    },
    {
      filter: { operator: 'onOrBefore', value: '2026-12-26' },
      labels: ['a1', 'a2', 'a3'],
    },
  ])(
    'starts the days of $filter.operator at midnight in the column’s zone, whatever the session’s',
    async ({ filter, labels }) => {
      for (const sessionZone of ['UTC', 'America/New_York', 'Asia/Tokyo']) {
        expect(
          await readPage({
            column: 'starts_at',
            filter,
            sessionZone,
            timeZones: { starts_at: 'Europe/Madrid' },
          }),
        ).toStrictEqual(counted(labels));
      }
    },
  );

  it.each<{
    readonly filter: ReadArgs['filter'];
    readonly previous: readonly QueryFilter[];
  }>([
    {
      filter: { operator: 'equals', value: '2026-12-26' },
      previous: [{ column: 'starts_on', operator: 'eq', value: '2026-12-26' }],
    },
    {
      filter: { operator: 'after', value: '2026-12-26' },
      previous: [{ column: 'starts_on', operator: 'gt', value: '2026-12-26' }],
    },
    {
      filter: { operator: 'before', value: '2026-12-27' },
      previous: [{ column: 'starts_on', operator: 'lt', value: '2026-12-27' }],
    },
    {
      filter: {
        operator: 'between',
        value: '2026-12-26',
        value2: '2026-12-27',
      },
      previous: [
        { column: 'starts_on', operator: 'gte', value: '2026-12-26' },
        { column: 'starts_on', operator: 'lte', value: '2026-12-27' },
      ],
    },
  ])(
    'keeps the rows $filter.operator selected on a date column before days had bounds',
    async ({ filter, previous }) => {
      const before = await readLabels(previous);

      expect(before.length).toBeGreaterThan(0);

      for (const timeZones of [
        undefined,
        { starts_on: 'Pacific/Kiritimati' },
        { starts_on: 'Pacific/Pago_Pago' },
      ]) {
        expect(
          await readPage({
            column: 'starts_on',
            filter,
            sessionZone: 'America/New_York',
            ...(timeZones !== undefined && { timeZones }),
          }),
        ).toStrictEqual(counted(before));
      }
    },
  );
});
