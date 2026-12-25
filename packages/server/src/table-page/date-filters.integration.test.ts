/**
 * Date filters and period groups through the table-page reader, against a real Postgres:
 * which rows a bound selects depends on how the server casts it, to a `timestamptz` in the
 * session's zone or to a `date`, and which day a row is grouped under depends on the zone
 * `date_trunc` runs in, so the calendar-day claims are only checked here. Each read runs in a
 * transaction that sets the session zone, so the result does not depend on the server's own
 * setting.
 */

import { encodeDrillGroup } from '@lcabrera/api/olap/encode-drill-group.util';
import { OLAP_DRILL_GROUP_PARAM } from '@lcabrera/api/olap/olap.constants';
import { describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { QueryFilter } from '../db/query-builder/query-builder.types.ts';
import type { DateFilter } from '../filters/filters.types.ts';
import type { TablePageGroupRow, TablePageTarget } from './table-page.types.ts';

import { withTransaction } from '../db/with-transaction.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createGroupDetailReads } from './create-group-detail-reads.util.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

type Booking = Event & {
  readonly starts_at: Date;
};

type Event = {
  readonly id: number;
  readonly label: string;
};

type InSessionZoneArgs<TResult> = {
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly sessionZone: string;
};

type PeriodGroup = {
  readonly count: number;
  readonly detail: readonly string[];
  readonly locked: string | undefined;
  readonly total: number | undefined;
};

type PeriodRows = Readonly<Record<string, readonly string[]>>;

type ReadArgs = {
  readonly column: string;
  readonly filter: Omit<DateFilter, 'type'>;
  readonly sessionZone: string;
  readonly target?: TablePageTarget;
  readonly timeZones?: Readonly<Record<string, string>>;
};

type ReadPeriodGroupsArgs = {
  readonly period: 'day' | 'month';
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
  ('b3', '2026-12-27 23:30:00+01', '2026-12-27');
CREATE TABLE ${SCHEMA}.bookings (
  id serial PRIMARY KEY,
  label text NOT NULL,
  starts_at timestamptz NOT NULL
);
INSERT INTO ${SCHEMA}.bookings (label, starts_at) VALUES
  ('s1', '2026-03-29 00:30:00+01'),
  ('s2', '2026-03-29 03:30:00+02'),
  ('s3', '2026-03-29 23:30:00+02'),
  ('s4', '2026-03-30 00:30:00+02'),
  ('f1', '2026-10-25 00:30:00+02'),
  ('f2', '2026-10-25 02:30:00+02'),
  ('f3', '2026-10-25 02:30:00+01'),
  ('f4', '2026-10-25 23:30:00+01'),
  ('f5', '2026-10-26 00:30:00+01'),
  ('m1', '2026-12-01 00:30:00+01'),
  ('d4', '2026-12-25 23:45:00+01'),
  ('d1', '2026-12-26 00:30:00+01'),
  ('d2', '2026-12-26 23:59:30+01'),
  ('d3', '2026-12-27 00:15:00+01');`;

const TARGET = {
  allowedColumns: ['id', 'label', 'starts_at', 'starts_on'],
  schema: SCHEMA,
  table: 'events',
};

const BOOKINGS = {
  allowedColumns: ['id', 'label', 'starts_at'],
  schema: SCHEMA,
  table: 'bookings',
};

const MADRID = { starts_at: 'Europe/Madrid' };

const MADRID_DAYS: PeriodRows = {
  '2026-03-29': ['s1', 's2', 's3'],
  '2026-03-30': ['s4'],
  '2026-10-25': ['f1', 'f2', 'f3', 'f4'],
  '2026-10-26': ['f5'],
  '2026-12-01': ['m1'],
  '2026-12-25': ['d4'],
  '2026-12-26': ['d1', 'd2'],
  '2026-12-27': ['d3'],
};

const SPRING = ['s1', 's2', 's3', 's4'];
const AUTUMN = ['f1', 'f2', 'f3', 'f4', 'f5'];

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

const readPage = async ({
  column,
  filter,
  sessionZone,
  target = TARGET,
  timeZones,
}: ReadArgs) =>
  inSessionZone({
    run: async (tx) => {
      const reads = createTablePageReader<Event, 'id'>({
        primaryKey: 'id',
        target,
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

const readPeriodGroups = async ({
  period,
  sessionZone,
  timeZones,
}: ReadPeriodGroupsArgs) =>
  inSessionZone({
    run: async (tx) => {
      const zones = timeZones !== undefined && { timeZones };
      const reads = createTablePageReader<Booking, 'id'>({
        primaryKey: 'id',
        target: BOOKINGS,
        ...zones,
      }).inTransaction({ tx });
      const details = createGroupDetailReads({
        columns: [],
        limit: 50,
        reader: reads,
        ...zones,
      });
      const periods = { starts_at: period };
      const grouped = await reads.source.fetchPage({
        effectiveSorting: [],
        filters: {},
        grouping: {
          aggregates: [{ columnKey: 'id', fn: 'count' }],
          keys: ['starts_at'],
          mode: 'flat',
          periods,
        },
      });
      const groups: Record<string, PeriodGroup> = {};

      for (const row of grouped.data) {
        const { count, path } = (row as TablePageGroupRow).tableGroup;
        const query = new URLSearchParams({
          [OLAP_DRILL_GROUP_PARAM]: encodeDrillGroup({
            group: { isSubtotal: false, path },
            groupKeys: ['starts_at'],
            periods,
          }),
        });
        const request = new Request(
          `http://localhost/bookings?${query.toString()}`,
        );
        const page = await details.fetchPage({
          effectiveSorting: [],
          filters: {},
          request,
        });
        const locked = await details.resolveLockedFilters({ request });

        groups[String(path[0]?.label)] = {
          count,
          detail: page.data.map((item) => (item as Booking).label),
          locked: locked?.entries[0]?.value,
          total: page.total,
        };
      }

      return groups;
    },
    sessionZone,
  });

const toPeriodGroups = (rows: PeriodRows) =>
  Object.fromEntries(
    Object.entries(rows).map(([label, labels]) => [
      label,
      {
        count: labels.length,
        detail: labels,
        locked: label,
        total: labels.length,
      },
    ]),
  );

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

  it.each<{
    readonly groups: PeriodRows;
    readonly label: string;
    readonly period: ReadPeriodGroupsArgs['period'];
    readonly timeZones?: Readonly<Record<string, string>>;
  }>([
    {
      groups: MADRID_DAYS,
      label: 'its zone',
      period: 'day',
      timeZones: MADRID,
    },
    {
      groups: {
        '2026-03': SPRING,
        '2026-10': AUTUMN,
        '2026-12': ['m1', 'd4', 'd1', 'd2', 'd3'],
      },
      label: 'its zone',
      period: 'month',
      timeZones: MADRID,
    },
    {
      groups: {
        '2026-03-28': ['s1'],
        '2026-03-29': ['s2', 's3', 's4'],
        '2026-10-24': ['f1'],
        '2026-10-25': ['f2', 'f3', 'f4', 'f5'],
        '2026-11-30': ['m1'],
        '2026-12-25': ['d4', 'd1'],
        '2026-12-26': ['d2', 'd3'],
      },
      label: 'UTC, with no zones',
      period: 'day',
    },
    {
      groups: {
        '2026-03': SPRING,
        '2026-10': AUTUMN,
        '2026-11': ['m1'],
        '2026-12': ['d4', 'd1', 'd2', 'd3'],
      },
      label: 'UTC, when the zones leave the column out',
      period: 'month',
      timeZones: { label: 'Asia/Tokyo' },
    },
  ])(
    'groups a timestamptz by $period in $label, and opens each group on its own rows under its own label',
    async ({ groups, period, timeZones }) => {
      for (const sessionZone of ['UTC', 'Asia/Tokyo']) {
        expect(
          await readPeriodGroups({
            period,
            sessionZone,
            ...(timeZones !== undefined && { timeZones }),
          }),
        ).toStrictEqual(toPeriodGroups(groups));
      }
    },
  );

  it('groups each row under the day a date filter in the same zone selects it on', async () => {
    for (const [day, labels] of Object.entries(MADRID_DAYS)) {
      expect(
        await readPage({
          column: 'starts_at',
          filter: { operator: 'equals', value: day },
          sessionZone: 'America/New_York',
          target: BOOKINGS,
          timeZones: MADRID,
        }),
      ).toStrictEqual(counted(labels));
    }
  });
});
