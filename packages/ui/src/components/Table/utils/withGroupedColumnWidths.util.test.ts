import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import {
  DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH,
  DEFAULT_MIN_AGGREGATE_COLUMN_WIDTH,
} from '../Table.constants';
import { withGroupedColumnWidths } from './withGroupedColumnWidths.util';

type Row = {
  readonly amount: number;
  readonly region: string;
};

const columns: readonly TableColumn<Row>[] = [
  { key: 'region', label: 'Region', maxWidth: 180, minWidth: 130 },
  {
    dataType: 'number',
    key: 'amount',
    label: 'Amount',
    maxWidth: 180,
    minWidth: 130,
  },
];

type RunArgs = {
  readonly columns?: readonly TableColumn<Row>[];
  readonly groupingKeys?: readonly string[];
};

const run = ({
  columns: given = columns,
  groupingKeys = ['region'],
}: RunArgs = {}) =>
  withGroupedColumnWidths<Row>({ columns: given, groupingKeys });

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('withGroupedColumnWidths', () => {
  it('gives every grouped column the band, not the widths its source declared', () => {
    expect(
      run().map((column) => [column.minWidth, column.maxWidth]),
    ).toStrictEqual([
      [DEFAULT_MIN_AGGREGATE_COLUMN_WIDTH, DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH],
      [DEFAULT_MIN_AGGREGATE_COLUMN_WIDTH, DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH],
    ]);
  });

  it('leaves the band wide enough to drag, which the source widths were not', () => {
    const [region] = run();

    expect(region?.maxWidth).toBeGreaterThan(region?.minWidth ?? 0);
  });

  it('takes the band the consuming build declares', () => {
    vi.stubEnv('VITE_TABLE_AGGREGATE_MIN_WIDTH', '120');
    vi.stubEnv('VITE_TABLE_AGGREGATE_MAX_WIDTH', '900');

    expect(
      run().map((column) => [column.minWidth, column.maxWidth]),
    ).toStrictEqual([
      [120, 900],
      [120, 900],
    ]);
  });

  it('changes nothing while no grouping is applied', () => {
    expect(run({ groupingKeys: [] })).toBe(columns);
  });

  it('changes nothing when every applied key is undeclared', () => {
    expect(run({ groupingKeys: ['country'] })).toBe(columns);
  });

  it('gives a group the width its app declares and a sum its own least width, in columns that grow with their cells', () => {
    const grown = columns.map((column) => ({
      ...column,
      isContentSized: true,
      width: 145,
    }));

    expect(
      run({ columns: grown }).map((column) => [
        column.minWidth,
        column.maxWidth,
      ]),
    ).toStrictEqual([
      [145, DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH],
      [130, DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH],
    ]);
  });

  it.each([
    { expected: [200, 600], width: undefined },
    { expected: [200, 600], width: 'fill' },
    { expected: [700, 1100], width: 700 },
  ] as const)(
    'sizes a group of width $width to $expected',
    ({ expected, width }) => {
      const [region] = run({
        columns: [
          {
            isContentSized: true,
            key: 'region',
            label: 'Region',
            ...(width !== undefined && { width }),
          },
        ],
      });

      expect([region?.minWidth, region?.maxWidth]).toStrictEqual(expected);
    },
  );
});
