import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { expandAxisAggregateColumns } from './expandAxisAggregateColumns.util';

type Row = {
  readonly customer_type: string;
  readonly quantity: number;
  readonly sold_on?: Date;
  readonly total_amount: number;
};

const columns: readonly TableColumn<Row>[] = [
  { key: 'customer_type', label: 'Customer Type' },
  { dataType: 'currency', key: 'total_amount', label: 'Total Amount' },
];

type ExpandAxisValuesArgs = {
  readonly sourceColumns: readonly TableColumn<Row>[];
  readonly values: readonly unknown[];
};

const expandAxisValues = ({ sourceColumns, values }: ExpandAxisValuesArgs) =>
  expandAxisAggregateColumns<Row>({
    aggregates: [{ columnKey: 'total_amount', fn: 'sum' }],
    axisKey: 'sold_on',
    columnOrder: ['customer_type', 'total_amount'] as never,
    columnPinning: { left: [], right: [] },
    columns: sourceColumns,
    columnVisibility: new Set(),
    emitted: values.map((value, index) => ({
      alias: `sum_total_amount_c${String(index)}`,
      axis: { value },
      columnKey: 'total_amount',
      fn: 'sum',
    })),
    groupingKeys: ['customer_type'],
  }).columns.filter((column) => String(column.key).startsWith('sum_'));

describe('expandAxisAggregateColumns', () => {
  it('replaces the measured column with one column per emitted alias', () => {
    const result = expandAxisAggregateColumns<Row>({
      aggregates: [{ columnKey: 'total_amount', fn: 'sum' }],
      axisKey: 'sold_on',
      columnOrder: ['customer_type', 'total_amount'] as never,
      columnPinning: { left: [], right: [] },
      columns,
      columnVisibility: new Set(),
      emitted: [
        {
          alias: 'sum_total_amount_c0',
          axis: { value: 'Pending' },
          columnKey: 'total_amount',
          fn: 'sum',
        },
      ],
      groupingKeys: ['customer_type'],
    });

    expect(result.columns.map((column) => String(column.key))).toStrictEqual([
      'customer_type',
      'sum_total_amount_c0',
    ]);
    expect(result.columns[1]?.label).toBe('Pending');
    expect(result.columns[1]?.isSortable).toBe(false);
    expect(result.columns[1]?.headerGroupLabel).toBeUndefined();
  });

  it('hides only the aliases of the measured column that was hidden', () => {
    const twoMeasures: readonly TableColumn<Row>[] = [
      { key: 'customer_type', label: 'Customer Type' },
      { dataType: 'currency', key: 'total_amount', label: 'Total Amount' },
      { dataType: 'number', key: 'quantity', label: 'Quantity' },
    ];

    const result = expandAxisAggregateColumns<Row>({
      aggregates: [
        { columnKey: 'total_amount', fn: 'sum' },
        { columnKey: 'quantity', fn: 'sum' },
      ],
      axisKey: 'sold_on',
      columnOrder: ['customer_type', 'total_amount', 'quantity'] as never,
      columnPinning: { left: [], right: [] },
      columns: twoMeasures,
      columnVisibility: new Set(['total_amount']) as never,
      emitted: [
        {
          alias: 'sum_total_amount_c0',
          axis: { value: 'Pending' },
          columnKey: 'total_amount',
          fn: 'sum',
        },
        {
          alias: 'sum_quantity_c0',
          axis: { value: 'Pending' },
          columnKey: 'quantity',
          fn: 'sum',
        },
        {
          alias: 'sum_total_amount_c1',
          axis: { value: 'Shipped' },
          columnKey: 'total_amount',
          fn: 'sum',
        },
        {
          alias: 'sum_quantity_c1',
          axis: { value: 'Shipped' },
          columnKey: 'quantity',
          fn: 'sum',
        },
      ],
      groupingKeys: ['customer_type'],
    });

    expect([...result.columnVisibility]).toStrictEqual([
      'sum_total_amount_c0',
      'sum_total_amount_c1',
    ]);
    expect(result.columns.map((column) => String(column.key))).toStrictEqual([
      'customer_type',
      'sum_total_amount_c0',
      'sum_total_amount_c1',
      'sum_quantity_c0',
      'sum_quantity_c1',
    ]);
    expect(
      result.columns.slice(1).map((column) => ({
        headerGroupLabel: column.headerGroupLabel,
        label: column.label,
      })),
    ).toStrictEqual([
      { headerGroupLabel: 'Total Amount', label: 'Sum · Pending' },
      { headerGroupLabel: 'Total Amount', label: 'Sum · Shipped' },
      { headerGroupLabel: 'Quantity', label: 'Sum · Pending' },
      { headerGroupLabel: 'Quantity', label: 'Sum · Shipped' },
    ]);
  });

  it('keeps the date of the axis beside its label, and only a date', () => {
    const soldOn = new Date('2026-03-15T12:00:00');
    const derived = expandAxisValues({
      sourceColumns: columns,
      values: [soldOn, 'Pending'],
    });

    expect(derived[0]).toMatchObject({
      axisDate: soldOn,
      label: 'Mar 15, 2026',
    });
    expect(derived[0]).not.toHaveProperty('axisDateFormat');
    expect(derived[1]).not.toHaveProperty('axisDate');
  });

  it("writes a date header in the format of the axis column, not the measure's", () => {
    const date = { preset: 'long', timeZone: 'Asia/Tokyo' } as const;
    const derived = expandAxisValues({
      sourceColumns: [
        { format: { date }, key: 'sold_on', label: 'Sold On' },
        {
          format: { date: { preset: 'short' } },
          key: 'total_amount',
          label: 'Total Amount',
        },
      ],
      values: [new Date('2025-12-31T15:30:00Z'), 'Pending'],
    });

    expect(derived[0]).toMatchObject({
      axisDateFormat: date,
      label: 'January 1, 2026',
    });
    expect(derived[1]).not.toHaveProperty('axisDateFormat');
  });

  it('starts each value from the least width of its column where columns grow with their cells', () => {
    const [north] = expandAxisValues({
      sourceColumns: columns.map((column) => ({
        ...column,
        isContentSized: true,
        minWidth: 90,
      })),
      values: ['North'],
    });

    expect([north?.minWidth, north?.shouldFitLabel]).toStrictEqual([90, true]);
  });
});
