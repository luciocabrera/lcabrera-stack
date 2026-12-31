// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vite-plus/test';

import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type {
  SortingState,
  TableColumn,
  TableLayoutMode,
  TableSortMode,
} from './Table.types';

import { Table } from './Table.component';

type MenuCommand = {
  readonly label: string;
  readonly name: string;
};

type Order = {
  readonly city: string;
  readonly placedOn: string;
  readonly reference: string;
};

type OrdersProps = {
  readonly initialSorting?: SortingState<Order>;
  readonly layout?: TableLayoutMode;
  readonly sortMode?: TableSortMode;
};

const ORDERS: readonly Order[] = [
  { city: 'Oslo', placedOn: '2024-02-20', reference: 'Beta' },
  { city: 'Lima', placedOn: '2024-01-15', reference: 'Delta' },
  { city: 'Oslo', placedOn: '2024-03-02', reference: 'Alpha' },
  { city: 'Lima', placedOn: '2024-02-21', reference: 'Gamma' },
];

const COLUMNS: readonly TableColumn<Order>[] = [
  { dataType: 'string', key: 'city', label: 'City' },
  { dataType: 'date', key: 'placedOn', label: 'Placed On' },
  { dataType: 'string', key: 'reference', label: 'Reference' },
];

const NEWEST_FIRST: SortingState<Order> = [
  { columnKey: 'placedOn', direction: 'desc' },
];

const CITY_THEN_NEWEST: SortingState<Order> = [
  { columnKey: 'city', direction: 'asc' },
  { columnKey: 'placedOn', direction: 'desc' },
];

const FEATURES = { columnMenu: true, settings: true, toolbar: true };

const Orders = ({ layout, ...props }: OrdersProps) =>
  layout === 'static' ? (
    <Table
      columns={COLUMNS}
      features={FEATURES}
      layout='static'
      response={ORDERS}
      {...props}
    />
  ) : (
    <Table columns={COLUMNS} response={ORDERS} {...props} />
  );

const settle = () => act(async () => {});

const press = async (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
  await settle();
};

const pressInPanel = async (name: string) => {
  fireEvent.click(
    within(screen.getByRole('tabpanel')).getByRole('button', { name }),
  );
  await settle();
};

const openSortingTab = async () => {
  fireEvent.click(screen.getByRole('tab', { name: 'Sorting' }));
  await settle();
};

const runMenuCommand = async ({ label, name }: MenuCommand) => {
  await press(`${label} column actions`);
  fireEvent.click(screen.getByRole('button', { hidden: true, name }));
  await settle();
};

const pickFromMenu = (label: string) =>
  runMenuCommand({ label, name: 'Ascending' });

const openColumnSettings = async (label: string) => {
  await press(`${label} column actions`);
  fireEvent.click(screen.getByText('Manage Column'));
  await settle();
};

const pickFromSettings = async (label: string) => {
  await openColumnSettings(label);
  await openSortingTab();
  await pressInPanel('Ascending');
  await press('Accept');
};

const sortedColumns = () =>
  screen.getAllByRole('columnheader').flatMap((header) => {
    const ariaSort = header.getAttribute('aria-sort');
    const label = within(header).getByTestId('table-header-label').textContent;

    return ariaSort === 'ascending' || ariaSort === 'descending'
      ? [`${label} ${ariaSort}`]
      : [];
  });

const references = () =>
  [...document.querySelectorAll('td[data-column-key="reference"]')]
    .map((cell) => cell.textContent)
    .join(' ');

beforeAll(stubPopoverAndDialog);

afterEach(cleanup);

describe.each(['virtual', 'static'] as const)(
  'the initial sorting of a %s table',
  (layout) => {
    it('is on its header until the first pressed header replaces it, and the next one is added', async () => {
      render(<Orders initialSorting={NEWEST_FIRST} layout={layout} />);
      expect(sortedColumns()).toStrictEqual(['Placed On descending']);
      expect(references()).toBe('Alpha Gamma Beta Delta');

      await press('City');
      expect(sortedColumns()).toStrictEqual(['City ascending']);
      expect(references()).toBe('Delta Gamma Beta Alpha');

      await press('Reference');
      await press('Reference');
      expect(sortedColumns()).toStrictEqual([
        'City ascending',
        'Reference descending',
      ]);
      expect(references()).toBe('Gamma Delta Beta Alpha');
    });

    it.each([
      { pick: press, place: 'a header' },
      { pick: pickFromMenu, place: 'the column menu' },
      { pick: pickFromSettings, place: 'the column’s own settings' },
    ])('gives way as a whole to a pick in $place', async ({ pick }) => {
      render(<Orders initialSorting={CITY_THEN_NEWEST} layout={layout} />);

      await pick('Reference');

      expect(sortedColumns()).toStrictEqual(['Reference ascending']);
      expect(references()).toBe('Alpha Beta Delta Gamma');
    });

    it.each([
      { pick: press, place: 'a header' },
      { pick: pickFromMenu, place: 'the column menu' },
      { pick: pickFromSettings, place: 'the column’s own settings' },
    ])(
      'turns only its own column when that is picked in $place',
      async ({ pick }) => {
        render(<Orders initialSorting={CITY_THEN_NEWEST} layout={layout} />);

        await pick('Placed On');

        expect(sortedColumns()).toStrictEqual([
          'City ascending',
          'Placed On ascending',
        ]);
        expect(references()).toBe('Delta Gamma Beta Alpha');
      },
    );

    it('stays in use when settings are accepted without a new sort', async () => {
      render(<Orders initialSorting={CITY_THEN_NEWEST} layout={layout} />);

      await press('Table settings');
      await press('Accept');
      await openColumnSettings('Reference');
      await press('Accept');
      expect(sortedColumns()).toStrictEqual([
        'City ascending',
        'Placed On descending',
      ]);

      await press('Reference');
      expect(sortedColumns()).toStrictEqual(['Reference ascending']);
    });

    it('keeps its lines in the table settings, and the list is then the reader’s own', async () => {
      render(<Orders initialSorting={CITY_THEN_NEWEST} layout={layout} />);

      await press('Table settings');
      await openSortingTab();
      await pressInPanel('Sort Placed On descending');
      await press('Accept');
      expect(sortedColumns()).toStrictEqual([
        'City ascending',
        'Placed On ascending',
      ]);

      await press('Reference');
      expect(sortedColumns()).toStrictEqual([
        'City ascending',
        'Placed On ascending',
        'Reference ascending',
      ]);
      expect(references()).toBe('Delta Gamma Beta Alpha');
    });

    it('stays in front of a column added in the table settings', async () => {
      render(<Orders initialSorting={NEWEST_FIRST} layout={layout} />);

      await press('Table settings');
      await openSortingTab();
      await pressInPanel('Select a column...');
      fireEvent.click(screen.getByRole('option', { name: 'City' }));
      await settle();
      await pressInPanel('Add');
      await press('Accept');

      expect(sortedColumns()).toStrictEqual([
        'City ascending',
        'Placed On descending',
      ]);
      expect(references()).toBe('Alpha Gamma Beta Delta');
    });

    it('does not come back into use when the table renders again after a pick', async () => {
      const table = <Orders initialSorting={NEWEST_FIRST} layout={layout} />;
      const { rerender } = render(table);

      await press('City');
      rerender(<Orders initialSorting={CITY_THEN_NEWEST} layout={layout} />);
      await settle();
      await press('Reference');

      expect(sortedColumns()).toStrictEqual([
        'City ascending',
        'Reference ascending',
      ]);
    });

    it('is not what a cleared sort returns to', async () => {
      render(<Orders initialSorting={NEWEST_FIRST} layout={layout} />);

      await runMenuCommand({ label: 'Placed On', name: 'Clear Sorting' });
      expect(sortedColumns()).toStrictEqual([]);
      expect(references()).toBe('Beta Delta Alpha Gamma');

      await press('City');
      expect(sortedColumns()).toStrictEqual(['City ascending']);
    });
  },
);

describe('the initial sorting of a table', () => {
  it('keeps its other columns when Sort by above the cards changes one', async () => {
    render(
      <Table
        columns={COLUMNS}
        compactLayout='cards'
        features={FEATURES}
        initialSorting={CITY_THEN_NEWEST}
        layout='static'
        response={ORDERS}
      />,
    );

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), {
      target: { value: 'reference' },
    });
    await settle();
    expect(sortedColumns()).toStrictEqual([
      'Placed On descending',
      'Reference ascending',
    ]);

    await press('City');
    expect(sortedColumns()).toStrictEqual([
      'City ascending',
      'Placed On descending',
      'Reference ascending',
    ]);
  });

  it('gives way to each pick in single mode', async () => {
    render(<Orders initialSorting={CITY_THEN_NEWEST} sortMode='single' />);
    expect(sortedColumns()).toStrictEqual(['City ascending']);

    await press('Reference');
    expect(sortedColumns()).toStrictEqual(['Reference ascending']);

    await press('Placed On');
    expect(sortedColumns()).toStrictEqual(['Placed On ascending']);
  });

  it.each([
    { initialSorting: undefined, state: 'missing' },
    { initialSorting: [], state: 'empty' },
  ])('changes nothing when it is $state', async ({ initialSorting }) => {
    render(<Orders initialSorting={initialSorting} />);
    expect(sortedColumns()).toStrictEqual([]);

    await press('City');
    await press('Reference');

    expect(sortedColumns()).toStrictEqual([
      'City ascending',
      'Reference ascending',
    ]);
  });
});
