import { describe, expect, it } from 'vite-plus/test';

import type { ReadScope } from '../query-builder/query-builder.types.ts';
import type { ColumnGroupingCapability } from './group-query-builder.types.ts';

import { resolveGroupKeyColumns } from './resolve-group-key-columns.util.ts';

const SCOPE: ReadScope = {
  base: {
    allowedColumns: ['status'],
    qualifier: 'items',
    schema: 'catalog',
    table: 'items',
  },
  from: '"catalog"."items"',
  joins: new Map([
    [
      'vendor',
      {
        allowedColumns: ['opened_on'],
        qualifier: 'vendor',
        schema: 'catalog',
        table: 'vendors',
      },
    ],
  ]),
};

const temporal = (typeName: string): ColumnGroupingCapability => ({
  aggregates: ['count'],
  canGroup: true,
  column: typeName,
  periods: ['day', 'month'],
  role: 'dimension',
  typeName,
});

const ZONED_KEYS = [
  'constructor',
  'ends_at',
  'starts_at',
  'starts_on',
  'status',
];

const zonedColumns = (
  args: Omit<
    Parameters<typeof resolveGroupKeyColumns>[0],
    'allowedColumns' | 'capabilities' | 'keys'
  >,
) =>
  resolveGroupKeyColumns({
    allowedColumns: ZONED_KEYS,
    capabilities: {
      constructor: temporal('timestamptz'),
      ends_at: temporal('timestamptz'),
      starts_at: temporal('timestamptz'),
      starts_on: temporal('date'),
    },
    keys: ZONED_KEYS,
    ...args,
  }).map(({ expression, timeZone }) => ({ expression, timeZone }));

describe('resolveGroupKeyColumns', () => {
  it('leaves a single-target key bare', () => {
    expect(
      resolveGroupKeyColumns({
        allowedColumns: ['status'],
        capabilities: {},
        keys: ['status'],
      }),
    ).toEqual([
      { expression: '"status"', name: 'status', projection: '"status"' },
    ]);
  });

  it('qualifies every key over a join and aliases a joined one', () => {
    expect(
      resolveGroupKeyColumns({
        allowedColumns: ['status'],
        capabilities: {},
        keys: ['status', { column: 'opened_on', source: 'vendor' }],
        scope: SCOPE,
      }),
    ).toEqual([
      {
        expression: '"items"."status"',
        name: 'status',
        projection: '"items"."status"',
      },
      {
        expression: '"vendor"."opened_on"',
        name: 'vendor.opened_on',
        projection: '"vendor"."opened_on" AS "vendor.opened_on"',
      },
    ]);
  });

  it('truncates a joined key by the period keyed by its projected name', () => {
    const [column] = resolveGroupKeyColumns({
      allowedColumns: ['status'],
      capabilities: {},
      keys: [{ column: 'opened_on', source: 'vendor' }],
      periods: { 'vendor.opened_on': 'month' },
      scope: SCOPE,
    });

    expect(column?.projection).toBe(
      `date_trunc('month', "vendor"."opened_on"::timestamp) AS "vendor.opened_on"`,
    );
  });

  it('binds one zone parameter per zoned period key, numbered from the index it is given', () => {
    expect(
      zonedColumns({
        periods: {
          constructor: 'day',
          ends_at: 'month',
          starts_on: 'day',
        } as const,
        startParamIndex: 4,
        timeZones: {
          ends_at: 'Asia/Tokyo',
          starts_at: 'UTC',
          starts_on: 'Europe/Madrid',
          status: 'UTC',
        },
      }),
    ).toStrictEqual([
      {
        expression: `date_trunc('day', "constructor", 'UTC')`,
        timeZone: undefined,
      },
      {
        expression: `date_trunc('month', "ends_at", $4)`,
        timeZone: 'Asia/Tokyo',
      },
      { expression: '"starts_at"', timeZone: undefined },
      {
        expression: `date_trunc('day', "starts_on"::timestamp)`,
        timeZone: undefined,
      },
      { expression: '"status"', timeZone: undefined },
    ]);
  });

  it('numbers the zone parameters from $1 by default, one after another', () => {
    expect(
      zonedColumns({
        periods: {
          constructor: 'day',
          ends_at: 'day',
          starts_at: 'month',
        } as const,
        timeZones: { ends_at: 'Asia/Tokyo', starts_at: 'Europe/Madrid' },
      })
        .map(({ expression }) => expression)
        .slice(1, 3),
    ).toStrictEqual([
      `date_trunc('day', "ends_at", $1)`,
      `date_trunc('month', "starts_at", $2)`,
    ]);
  });
});
