// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type {
  TableColumn,
  TableColumnsState,
  TableLayoutChoice,
} from './Table.types';

import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';
import { tableBodyCellStyles } from './TableBodyCell/TableBodyCell.stylex';
import { tableBodyCellCardStyles } from './TableBodyCell/TableBodyCellCard.stylex';

type Entry = {
  readonly amount: number;
  readonly id: string;
  readonly name: string;
  readonly note: string;
};

type RenderArgs = {
  readonly columnMenu?: boolean;
  readonly columnsState?: Partial<TableColumnsState<Entry>>;
  readonly isLoading?: boolean;
  readonly layoutChoice?: TableLayoutChoice<Entry>;
  readonly sortSign?: boolean;
};

const COLUMNS: readonly TableColumn<Entry>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Reference' },
  { key: 'name', label: 'Name' },
  { dataType: 'number', key: 'amount', label: 'Amount' },
  { isSortable: false, key: 'note', label: 'Note' },
];

const ROWS: readonly Entry[] = [
  { amount: 12, id: 'A-1', name: 'Bo', note: 'x' },
  { amount: 7, id: 'A-2', name: 'Al', note: 'y' },
];

const renderTable = ({
  columnMenu = true,
  columnsState,
  isLoading = false,
  layoutChoice = { layout: 'static' },
  sortSign,
}: RenderArgs = {}) =>
  render(
    <NotificationProvider>
      <TableConfigProvider<Entry>
        columnsState={{ ...columnsState, columns: [...COLUMNS] }}
      >
        <TableFocusProvider>
          <TableOwnStackContext value>
            <Table
              {...layoutChoice}
              columns={COLUMNS}
              features={{ columnMenu, sortSign }}
              isLoading={isLoading}
              response={ROWS}
            />
          </TableOwnStackContext>
        </TableFocusProvider>
      </TableConfigProvider>
    </NotificationProvider>,
  );

const styleOf = (element: Element | null | undefined) =>
  element?.getAttribute('style') ?? '';

const headerOf = (name: string) =>
  screen
    .getAllByRole('columnheader')
    .find(({ textContent }) => textContent.startsWith(name));

const cellsOf = (columnKey: string) =>
  screen
    .getAllByTestId('table-body-cell')
    .filter(({ dataset }) => dataset.columnKey === columnKey);

afterEach(cleanup);

describe('the room of the sort sign', () => {
  it('is in the offset of a pinned column, the same in the header and the body', () => {
    renderTable({
      columnsState: { columnPinning: { left: ['id', 'name'], right: [] } },
    });

    expect(styleOf(headerOf('Reference'))).toMatch(/left: 0/u);
    expect(styleOf(headerOf('Name'))).toMatch(/left: 76px/u);
    expect(styleOf(cellsOf('name')[0])).toMatch(/left: 76px/u);
  });

  it('goes only to the sorted column while the column menu is off', () => {
    renderTable({
      columnMenu: false,
      columnsState: { sorting: [{ columnKey: 'name', direction: 'asc' }] },
    });

    expect(styleOf(headerOf('Name'))).toMatch(/minWidth: 76px/u);
    expect(styleOf(headerOf('Amount'))).toMatch(/minWidth: 60px/u);
  });

  it.each([
    { isLoading: false, rows: 'its rows' },
    { isLoading: true, rows: 'its placeholder rows' },
  ])(
    'is in every cell of a sortable static column in $rows, away from the content',
    ({ isLoading }) => {
      renderTable({ isLoading });

      expect(
        cellsOf('name').every((element) =>
          hasStylexStyle({
            element,
            style: tableBodyCellStyles.signRoom(0, 16),
          }),
        ),
      ).toBe(true);
      expect(styleOf(cellsOf('name')[0])).toMatch(/End: calc\(.* \+ 16px\)/u);
      expect(styleOf(cellsOf('amount')[0])).toMatch(
        /Start: calc\(.* \+ 16px\)/u,
      );
      expect(styleOf(cellsOf('note')[0])).not.toMatch(/16px/u);
    },
  );

  it('is nowhere with the sort sign off', () => {
    renderTable({
      columnsState: {
        columnPinning: { left: ['id', 'name'], right: [] },
        sorting: [{ columnKey: 'name', direction: 'asc' }],
      },
      sortSign: false,
    });

    expect(styleOf(headerOf('Name'))).toMatch(/left: 60px/u);
    expect(styleOf(cellsOf('name')[0])).toMatch(/left: 60px/u);
    expect(styleOf(headerOf('Amount'))).toMatch(/minWidth: 60px/u);
    expect(styleOf(cellsOf('amount')[0])).not.toMatch(/16px/u);
  });

  it('ends where the row becomes a card', () => {
    renderTable({ layoutChoice: { compactLayout: 'cards', layout: 'static' } });

    expect(
      hasStylexStyle({
        element: cellsOf('name')[0] as HTMLElement,
        style: tableBodyCellCardStyles.signRoom(0, 16),
      }),
    ).toBe(true);
  });
});
