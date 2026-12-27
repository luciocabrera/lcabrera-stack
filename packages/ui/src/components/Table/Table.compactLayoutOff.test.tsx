/**
 * The markup a table renders when nothing asks for a compact layout. The snapshots were recorded before the option existed, so a class, role or element it adds to such a table fails here.
 */

import type { ReactElement } from 'react';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from './Table.types';

import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';

type Entry = {
  readonly amount: number;
  readonly id: string;
  readonly isPaid: boolean;
};

const COLUMNS: readonly TableColumn<Entry>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Reference' },
  {
    cell: { kind: 'badge' },
    dataType: 'boolean',
    key: 'isPaid',
    label: 'Paid',
  },
  {
    align: 'end',
    dataType: 'number',
    key: 'amount',
    label: 'Amount',
    width: 90,
  },
  {
    key: 'actions',
    label: 'Actions',
    render: () => <button type='button'>Open</button>,
  },
];

const ROWS: readonly Entry[] = [
  { amount: 12, id: 'A-1', isPaid: true },
  { amount: 7, id: 'A-2', isPaid: false },
];

const toLines = (tree: ReactElement) =>
  renderToStaticMarkup(tree)
    .replaceAll(/<svg.*?<\/svg>/gu, '')
    .replaceAll('><', '>\n<');

const inPinnedStack = (table: ReactElement) => (
  <TableConfigProvider<Entry>
    columnsState={{
      columnPinning: { left: ['id'], right: [] },
      columns: [...COLUMNS],
    }}
  >
    <TableFocusProvider>
      <TableOwnStackContext value>{table}</TableOwnStackContext>
    </TableFocusProvider>
  </TableConfigProvider>
);

const staticTable = ({ isLoading = false, rows = ROWS }) => (
  <Table<Entry, readonly Entry[]>
    columns={COLUMNS}
    dataSelector={(response) => response}
    footer='Two entries'
    isLoading={isLoading}
    layout='static'
    response={rows}
    title='Entries'
  />
);

describe('a table with no compact layout', () => {
  it.each([
    { kind: 'rows', table: staticTable({}) },
    { kind: 'no rows', table: staticTable({ rows: [] }) },
    { kind: 'rows on their way', table: staticTable({ isLoading: true }) },
  ])('renders the same markup for $kind', ({ table }) => {
    expect(toLines(inPinnedStack(table))).toMatchSnapshot();
  });
});
