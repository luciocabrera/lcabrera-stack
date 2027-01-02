import { expect, it } from 'vite-plus/test';

import type { ColumnSizingState, TableColumn } from '../Table.types';

import { getHeldTableWidth } from './getHeldTableWidth.util';

type Row = { readonly day: string; readonly name: string };

const toSizing = (widths: Partial<ColumnSizingState<Row>>) =>
  widths as ColumnSizingState<Row>;

const columns: readonly TableColumn<Row>[] = [
  { key: 'name', label: 'Name' },
  { key: 'day', label: 'Day' },
];

it('adds the stored widths of all columns', () => {
  expect(
    getHeldTableWidth({
      columns,
      columnSizing: toSizing({ day: 80.5, name: 120 }),
    }),
  ).toBe(200.5);
});

it('gives nothing while a column has no stored width', () => {
  expect(
    getHeldTableWidth({ columns, columnSizing: toSizing({ name: 120 }) }),
  ).toBeUndefined();
});
