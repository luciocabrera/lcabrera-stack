// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { renderTableCookieRoute } from '#ui/utils/tests/renderTableCookieRoute.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type { SortingState, TableColumn, TableProps } from './Table.types';
import type { TableLayoutProps } from './TableLayout/TableLayout.types';

import { FiltersDataProvider } from './contexts/FiltersData';
import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from './contexts/TableConfig/TablePersistenceContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';
import { TableLayout } from './TableLayout';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';
import { inferTableColumnsFromJson } from './utils/inferTableColumnsFromJson.util';

type Order = {
  readonly orderTotal: number;
  readonly placedOn: string;
  readonly reference: string;
};

const ORDERS: readonly Order[] = [
  { orderTotal: 20, placedOn: '2024-03-02', reference: 'Beta' },
  { orderTotal: 5, placedOn: '2024-01-15', reference: 'Alpha' },
  { orderTotal: 12, placedOn: '2024-02-20', reference: 'Gamma' },
];

const ORDER_COLUMNS: readonly TableColumn<Order>[] = [
  { dataType: 'number', key: 'orderTotal', label: 'Order Total' },
  { dataType: 'date', key: 'placedOn', label: 'Placed On' },
  { dataType: 'string', key: 'reference', label: 'Reference' },
];

type OrderPage = {
  readonly data: readonly Order[];
  readonly total: number;
};

beforeAll(stubPopoverAndDialog);

afterEach(cleanup);

const columnValues = (columnKey: keyof Order) =>
  screen
    .getAllByRole('gridcell')
    .filter((cell) => cell.dataset.columnKey === columnKey)
    .map((cell) => cell.textContent);

const headerLabels = () =>
  screen.getAllByTestId('table-header-label').map((label) => label.textContent);

const gridAncestorClasses = () => {
  const classes: string[] = [];

  for (
    let node = screen.getByTestId('table-scroll-container').parentElement;
    node !== null && node !== document.body;
    node = node.parentElement
  ) {
    classes.push(node.className);
  }

  return classes;
};

type UnwrappedOrdersProps = {
  readonly response: Promise<readonly Order[]> | readonly Order[];
};

const UnwrappedOrders = ({ response }: UnwrappedOrdersProps) => (
  <Table
    columns={ORDER_COLUMNS}
    icon={<span data-testid='table-icon' />}
    isFlexWrapperEnabled={false}
    response={response}
    title='Orders'
  />
);

const openColumnActions = (label: string) => {
  fireEvent.click(
    screen.getByRole('button', { name: `${label} column actions` }),
  );
};

const settle = () => act(async () => {});

const RerenderingParent = () => {
  const [renderCount, setRenderCount] = useState(0);

  return (
    <>
      <button
        onClick={() => {
          setRenderCount((count) => count + 1);
        }}
        type='button'
      >
        Re-render
      </button>
      <output data-testid='render-count'>{renderCount}</output>
      <Table
        columns={[{ dataType: 'string', key: 'reference', label: 'Reference' }]}
        response={ORDERS}
      />
    </>
  );
};

type SortColumnArgs = {
  readonly command: 'Ascending' | 'Clear Sorting' | 'Descending';
  readonly label: string;
};

const sortColumn = async ({ command, label }: SortColumnArgs) => {
  openColumnActions(label);
  fireEvent.click(screen.getByText(command));
  await settle();
};

const sortFromColumnDrawer = async ({ command, label }: SortColumnArgs) => {
  openColumnActions(label);
  fireEvent.click(screen.getByText('Manage Column'));
  await settle();
  fireEvent.click(screen.getByRole('tab', { name: 'Sorting' }));
  await settle();
  fireEvent.click(
    within(screen.getByRole('tabpanel')).getByRole('button', { name: command }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
  await settle();
};

const ariaSortOf = (label: string) =>
  screen
    .getAllByRole('columnheader')
    .find((header) => header.textContent?.includes(label) === true)
    ?.getAttribute('aria-sort');

const sortedHeaders = () =>
  screen
    .getAllByRole('columnheader')
    .map((header) => header.getAttribute('aria-sort'))
    .filter(
      (ariaSort) => ariaSort === 'ascending' || ariaSort === 'descending',
    );

const filterReference = async (value: string) => {
  openColumnActions('Reference');
  fireEvent.click(screen.getByText('Manage Column'));
  await settle();
  fireEvent.click(screen.getByRole('tab', { name: 'Filter' }));
  await settle();
  fireEvent.change(screen.getByPlaceholderText('Enter text...'), {
    target: { value },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
  await settle();
};

describe('Table from a plain array or a promise', () => {
  it('renders a declared actions column with no router', () => {
    render(
      <Table
        columns={[
          { dataType: 'string', key: 'reference', label: 'Reference' },
          {
            key: 'actions',
            label: 'Actions',
            render: (row: Order) => (
              <button type='button'>{`Open ${row.reference}`}</button>
            ),
          },
        ]}
        response={ORDERS}
      />,
    );

    expect(screen.getByRole('button', { name: 'Open Alpha' })).not.toBeNull();
  });

  it('renders a plain array with the columns it is given, with no providers or router', () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    expect(headerLabels()).toStrictEqual([
      'Order Total',
      'Placed On',
      'Reference',
    ]);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('renders the same rows from a promise of that array', async () => {
    await act(async () => {
      render(
        <Table columns={ORDER_COLUMNS} response={Promise.resolve(ORDERS)} />,
      );
    });

    expect(headerLabels()).toStrictEqual([
      'Order Total',
      'Placed On',
      'Reference',
    ]);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('keeps the caller’s props on the loading grid while the promise is pending', async () => {
    const pending = new Promise<readonly Order[]>(() => undefined);

    await act(async () => {
      render(<UnwrappedOrders response={pending} />);
    });
    const pendingLayout = gridAncestorClasses();
    const pendingIcons = screen.queryAllByTestId('table-icon').length;

    cleanup();
    render(<UnwrappedOrders response={ORDERS} />);

    expect(pendingIcons).toBe(1);
    expect(pendingLayout).toStrictEqual(gridAncestorClasses());
  });

  it('keeps the loading grid’s placeholder rows when a filter is active', async () => {
    const { rerender } = await act(async () =>
      render(
        <Table columns={ORDER_COLUMNS} response={Promise.resolve(ORDERS)} />,
      ),
    );

    await filterReference('Gamma');

    expect(columnValues('reference')).toStrictEqual(['Gamma']);

    await act(async () => {
      rerender(
        <Table
          columns={ORDER_COLUMNS}
          response={new Promise<readonly Order[]>(() => undefined)}
        />,
      );
    });

    const loadingGrid = screen
      .getAllByTestId('table-scroll-container')
      .find((container) => container.dataset.scrollLocked === 'true');
    const placeholderValues = within(loadingGrid ?? document.body)
      .queryAllByRole('gridcell')
      .filter((cell) => cell.dataset.columnKey === 'reference')
      .map((cell) => cell.textContent);

    expect(loadingGrid).toBeDefined();
    expect(placeholderValues.length).toBeGreaterThan(1);
    expect(new Set(placeholderValues)).toStrictEqual(new Set(['']));
  });

  it('shows a loading grid with its columns while the promise is pending', async () => {
    const pending = new Promise<readonly Order[]>(() => undefined);

    await act(async () => {
      render(<Table columns={ORDER_COLUMNS} response={pending} />);
    });

    expect(headerLabels()).toStrictEqual([
      'Order Total',
      'Placed On',
      'Reference',
    ]);
    expect(
      screen.getByTestId('table-scroll-container').dataset.scrollLocked,
    ).toBe('true');
  });

  it('does not re-read a selected response when the sort changes', async () => {
    const dataSelector = vi.fn((page: OrderPage) => page.data);

    render(
      <Table
        columns={ORDER_COLUMNS}
        dataSelector={dataSelector}
        response={{ data: ORDERS, total: 3 }}
      />,
    );
    const readsBeforeSort = dataSelector.mock.calls.length;

    await sortColumn({ command: 'Descending', label: 'Reference' });

    expect(readsBeforeSort).toBeGreaterThan(0);
    expect(dataSelector.mock.calls.length).toBe(readsBeforeSort);
  });

  it('reads a promised response through its selectors', async () => {
    await act(async () => {
      render(
        <Table
          columns={ORDER_COLUMNS}
          dataSelector={(page: OrderPage) => page.data}
          dataTotalSelector={(page: OrderPage) => page.total}
          response={Promise.resolve({ data: ORDERS, total: 3 })}
        />,
      );
    });

    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('renders columns a caller inferred from the rows', () => {
    const rows: readonly Record<string, unknown>[] = ORDERS;

    render(
      <Table columns={inferTableColumnsFromJson({ rows })} response={rows} />,
    );

    expect(headerLabels()).toStrictEqual([
      'Order Total',
      'Placed On',
      'Reference',
    ]);
  });

  it('requires the columns', () => {
    expectTypeOf<
      Record<never, never> extends Pick<TableProps<Order, unknown>, 'columns'>
        ? 'optional'
        : 'required'
    >().toEqualTypeOf<'required'>();
  });

  it('pairs the response with its selectors in the props type', () => {
    type Columns = { readonly columns: readonly TableColumn<Order>[] };
    type SelectPage = (page: OrderPage) => readonly Order[];

    expectTypeOf<Columns & { readonly response: readonly Order[] }>().toExtend<
      TableProps<Order, OrderPage>
    >();
    expectTypeOf<
      Columns & { readonly response: Promise<readonly Order[]> }
    >().toExtend<TableProps<Order, OrderPage>>();
    expectTypeOf<
      Columns & {
        readonly dataSelector: SelectPage;
        readonly response: Promise<OrderPage>;
      }
    >().toExtend<TableProps<Order, OrderPage>>();
    expectTypeOf<
      Columns & {
        readonly dataSelector: SelectPage;
        readonly response: OrderPage;
      }
    >().toExtend<TableProps<Order, OrderPage>>();

    expectTypeOf<
      Columns & {
        readonly dataSelector: SelectPage;
        readonly response: readonly Order[];
      }
    >().not.toExtend<TableProps<Order, OrderPage>>();
    expectTypeOf<Columns & { readonly response: OrderPage }>().not.toExtend<
      TableProps<Order, OrderPage>
    >();
    expectTypeOf<
      Columns & {
        readonly dataTotalSelector: (page: OrderPage) => number;
        readonly response: readonly Order[];
      }
    >().not.toExtend<TableProps<Order, OrderPage>>();
  });

  it('pairs the layout’s data promise with its selectors in the props type', () => {
    type LayoutBase = Pick<
      TableLayoutProps<Order, OrderPage>,
      'columnsState' | 'metaState'
    >;

    expectTypeOf<
      LayoutBase & { readonly dataPromise: Promise<readonly Order[]> }
    >().toExtend<TableLayoutProps<Order, OrderPage>>();
    expectTypeOf<
      LayoutBase & {
        readonly dataPromise: Promise<OrderPage>;
        readonly dataSelector: (page: OrderPage) => readonly Order[];
      }
    >().toExtend<TableLayoutProps<Order, OrderPage>>();

    expectTypeOf<
      LayoutBase & { readonly dataPromise: Promise<OrderPage> }
    >().not.toExtend<TableLayoutProps<Order, OrderPage>>();
    expectTypeOf<
      LayoutBase & {
        readonly dataPromise: Promise<readonly Order[]>;
        readonly onLoadMore: () => Promise<OrderPage>;
      }
    >().not.toExtend<TableLayoutProps<Order, OrderPage>>();
  });

  it('reorders the rendered rows when a column is sorted outside a router', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    await sortColumn({ command: 'Descending', label: 'Order Total' });

    expect(columnValues('reference')).toStrictEqual(['Beta', 'Gamma', 'Alpha']);

    await sortColumn({ command: 'Ascending', label: 'Order Total' });

    expect(columnValues('reference')).toStrictEqual(['Alpha', 'Gamma', 'Beta']);
  });

  it('keeps a sort and a filter when the parent re-renders with new inline columns', async () => {
    render(<RerenderingParent />);
    const rerenderParent = async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Re-render' }));
      await settle();
    };

    await sortColumn({ command: 'Descending', label: 'Reference' });
    await rerenderParent();

    expect(columnValues('reference')).toStrictEqual(['Gamma', 'Beta', 'Alpha']);

    await filterReference('Beta');
    await rerenderParent();

    expect(screen.getByTestId('render-count').textContent).toBe('2');
    expect(columnValues('reference')).toStrictEqual(['Beta']);
  });

  it('restores the given order when the sort is cleared', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    await sortColumn({ command: 'Ascending', label: 'Reference' });

    expect(columnValues('reference')).toStrictEqual(['Alpha', 'Beta', 'Gamma']);

    await sortColumn({ command: 'Clear Sorting', label: 'Reference' });

    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('narrows the rendered rows when a column is filtered outside a router', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    await filterReference('Gamma');

    expect(columnValues('reference')).toStrictEqual(['Gamma']);
  });

  it('opens the table settings with no app providers above it', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
    await settle();

    expect(screen.getAllByRole('tab').length).toBeGreaterThan(0);
  });

  it('offers no grouping, which needs a server, from the column menu or the settings', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    openColumnActions('Reference');
    await settle();

    expect(screen.getByText('Ascending')).not.toBeNull();
    expect(screen.queryByText('Group by This')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
    await settle();

    expect(
      screen.getAllByRole('tab').map((tab) => tab.textContent),
    ).not.toContain('Grouping');
    expect(
      screen.getByTestId('table-scroll-container').dataset.scrollLocked,
    ).toBe('false');
  });

  it('shows the empty state, with nothing to retry, when a filter matches no row', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    await filterReference('Delta');

    expect(screen.queryAllByRole('gridcell')).toStrictEqual([]);
    expect(
      screen.getByRole('heading', { name: 'No rows match these filters' }),
    ).not.toBeNull();
    expect(
      screen.getByRole('button', { name: 'Clear filters' }),
    ).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });

  it('moves the focus into the grid when the filters are cleared and there is no search box', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);
    await filterReference('Delta');
    const clear = screen.getByRole('button', { name: 'Clear filters' });

    clear.focus();
    fireEvent.click(clear);
    await settle();

    const grid = screen.getByRole('grid');

    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
    expect(grid.contains(document.activeElement)).toBe(true);
  });
});

const COLUMNS: readonly TableColumn<Order>[] = [
  { key: 'reference', label: 'Reference' },
];

describe('Table given rows inside another grid', () => {
  const ENCLOSING_COLUMNS: readonly TableColumn<Order>[] = [
    { key: 'orderTotal', label: 'Enclosing Total' },
  ];
  const ENCLOSING_PERSISTENCE = {
    columnSizing: vi.fn(),
    tableSearch: vi.fn(),
    tableSearchChange: vi.fn(),
    tableState: vi.fn(),
    uiFlags: vi.fn(),
  };

  const renderInsideEnclosingGrid = () =>
    render(
      <TablePersistenceContext value={ENCLOSING_PERSISTENCE}>
        <TableConfigProvider<Order>
          columnsState={{
            ...createEmptyColumnsState({ columns: ENCLOSING_COLUMNS }),
            sorting: [{ columnKey: 'orderTotal', direction: 'desc' }],
          }}
        >
          <TableFocusProvider>
            <FiltersDataProvider<Order> columns={[...ENCLOSING_COLUMNS]}>
              <Table columns={COLUMNS} response={ORDERS} title='Inner' />
            </FiltersDataProvider>
          </TableFocusProvider>
        </TableConfigProvider>
      </TablePersistenceContext>,
    );

  it('renders its own columns, in the given order, ignoring the enclosing grid', () => {
    renderInsideEnclosingGrid();

    expect(
      screen
        .getAllByTestId('table-header-label')
        .map((label) => label.textContent),
    ).toStrictEqual(['Reference']);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('sorts in memory without submitting through the enclosing grid', async () => {
    renderInsideEnclosingGrid();

    await sortColumn({ command: 'Ascending', label: 'Reference' });

    expect(columnValues('reference')).toStrictEqual(['Alpha', 'Beta', 'Gamma']);
    expect(ENCLOSING_PERSISTENCE.tableState).not.toHaveBeenCalled();
  });
});

describe('Table persistence inside a router', () => {
  it('does not re-read a route table’s response when a sort is written to the store', async () => {
    const dataSelector = vi.fn((page: OrderPage) => page.data);
    const routePersistence = {
      columnSizing: vi.fn(),
      tableSearch: vi.fn(),
      tableSearchChange: vi.fn(),
      tableState: vi.fn(),
      uiFlags: vi.fn(),
    };

    render(
      <NotificationProvider>
        <TablePersistenceContext value={routePersistence}>
          <TableConfigProvider<Order>
            columnsState={createEmptyColumnsState({ columns: COLUMNS })}
            metaState={{ persistenceKey: 'orders' }}
          >
            <TableFocusProvider>
              <FiltersDataProvider<Order> columns={[...COLUMNS]}>
                <TableOwnStackContext value>
                  <Table<Order, OrderPage>
                    columns={COLUMNS}
                    dataSelector={dataSelector}
                    response={{ data: ORDERS, total: 3 }}
                  />
                </TableOwnStackContext>
              </FiltersDataProvider>
            </TableFocusProvider>
          </TableConfigProvider>
        </TablePersistenceContext>
      </NotificationProvider>,
    );
    const readsBeforeSort = dataSelector.mock.calls.length;

    await sortColumn({ command: 'Descending', label: 'Reference' });

    expect(routePersistence.tableState).toHaveBeenCalledTimes(1);
    expect(dataSelector.mock.calls.length).toBe(readsBeforeSort);
  });

  it('submits a sort to the cookie action from the route-level layout', async () => {
    const dataPromise = Promise.resolve({ data: ORDERS });
    const submissions = await renderTableCookieRoute(
      <TableLayout<Order, { readonly data: readonly Order[] }>
        columnsState={createEmptyColumnsState({ columns: COLUMNS })}
        dataPromise={dataPromise}
        dataSelector={(page) => page.data}
        metaState={{ persistenceKey: 'orders' }}
      />,
    );

    await screen.findByText('Beta');
    openColumnActions('Reference');
    fireEvent.click(screen.getByText('Ascending'));

    await waitFor(() => {
      expect(submissions).toHaveLength(1);
    });
    expect(submissions[0]).toContain('"searchParamKey":"sorting"');
  });

  it('keeps the layout’s stack and persistence when it reads a rows array with no selector', async () => {
    const submissions = await renderTableCookieRoute(
      <TableLayout<Order, readonly Order[]>
        columnsState={{
          ...createEmptyColumnsState({
            columns: [{ key: 'reference', label: 'Layout Reference' }],
          }),
        }}
        dataPromise={Promise.resolve(ORDERS)}
        metaState={{ persistenceKey: 'orders' }}
      />,
    );

    await screen.findByText('Beta');

    expect(headerLabels()).toStrictEqual(['Layout Reference']);

    openColumnActions('Layout Reference');
    fireEvent.click(screen.getByText('Ascending'));

    await waitFor(() => {
      expect(submissions).toHaveLength(1);
    });
  });

  it('keeps a Table given rows in memory, submitting nothing', async () => {
    const submissions = await renderTableCookieRoute(
      <Table columns={COLUMNS} response={ORDERS} />,
    );

    await sortColumn({ command: 'Ascending', label: 'Reference' });

    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 50);
      });
    });

    expect(columnValues('reference')).toStrictEqual(['Alpha', 'Beta', 'Gamma']);
    expect(submissions).toStrictEqual([]);
  });
});

describe('Table sort mode', () => {
  it('adds a second sort key from the header menu by default', async () => {
    render(<Table columns={ORDER_COLUMNS} response={ORDERS} />);

    await sortColumn({ command: 'Descending', label: 'Order Total' });
    await sortColumn({ command: 'Ascending', label: 'Reference' });

    expect(ariaSortOf('Order Total')).toBe('descending');
    expect(ariaSortOf('Reference')).toBe('ascending');
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Gamma', 'Alpha']);
  });

  it('replaces the sort with the column picked from the header menu in single mode', async () => {
    render(
      <Table columns={ORDER_COLUMNS} response={ORDERS} sortMode='single' />,
    );

    await sortColumn({ command: 'Descending', label: 'Order Total' });
    await sortColumn({ command: 'Ascending', label: 'Reference' });

    expect(ariaSortOf('Order Total')).toBe('none');
    expect(ariaSortOf('Reference')).toBe('ascending');
    expect(sortedHeaders()).toStrictEqual(['ascending']);
    expect(columnValues('reference')).toStrictEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('clears the only sort from the header menu in single mode', async () => {
    render(
      <Table columns={ORDER_COLUMNS} response={ORDERS} sortMode='single' />,
    );

    await sortColumn({ command: 'Descending', label: 'Order Total' });
    await sortColumn({ command: 'Clear Sorting', label: 'Order Total' });

    expect(sortedHeaders()).toStrictEqual([]);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('replaces the sort with the column sorted from its settings drawer in single mode', async () => {
    render(
      <Table columns={ORDER_COLUMNS} response={ORDERS} sortMode='single' />,
    );

    await sortColumn({ command: 'Descending', label: 'Order Total' });
    await sortFromColumnDrawer({ command: 'Ascending', label: 'Reference' });

    expect(ariaSortOf('Order Total')).toBe('none');
    expect(sortedHeaders()).toStrictEqual(['ascending']);
    expect(columnValues('reference')).toStrictEqual(['Alpha', 'Beta', 'Gamma']);
  });
});

const acceptTableSettings = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
  await settle();
};

describe('Table sort mode with a seeded sort', () => {
  const SEEDED_SORTING = [
    { columnKey: 'orderTotal', direction: 'asc' },
    { columnKey: 'reference', direction: 'desc' },
  ] as const;

  const renderSeededLayout = () =>
    renderTableCookieRoute(
      <TableLayout<Order, readonly Order[]>
        columnsState={{
          ...createEmptyColumnsState({ columns: ORDER_COLUMNS }),
          sorting: [...SEEDED_SORTING],
        }}
        dataPromise={Promise.resolve(ORDERS)}
        metaState={{
          isTableSettingsOpen: true,
          isTableSettingsPinned: true,
          persistenceKey: 'orders',
          tableSettingsSelectedTab: 'sorting',
        }}
        sortMode='single'
      />,
    );

  it('keeps only the primary seeded key, so one header carries aria-sort', async () => {
    await renderSeededLayout();
    await screen.findByText('Beta');

    expect(ariaSortOf('Order Total')).toBe('ascending');
    expect(ariaSortOf('Reference')).toBe('none');
    expect(sortedHeaders()).toStrictEqual(['ascending']);
  });

  it('keeps the seeded key with its new direction when the drawer toggles it', async () => {
    await renderSeededLayout();
    await screen.findByText('Beta');

    fireEvent.click(
      screen.getByRole('button', { name: 'Sort Order Total ascending' }),
    );
    await acceptTableSettings();

    expect(ariaSortOf('Order Total')).toBe('descending');
    expect(sortedHeaders()).toStrictEqual(['descending']);
  });

  it('lists one sort key in the drawer, so there is nothing to reorder', async () => {
    await renderSeededLayout();
    await screen.findByText('Beta');

    expect(
      screen.queryByRole('button', { name: /^Sort Reference / }),
    ).toBeNull();
    expect(
      screen.getAllByRole('button', { name: /^Remove .* sort$/ }),
    ).toHaveLength(1);
  });

  it('leaves no sorted header when the drawer removes the seeded key', async () => {
    await renderSeededLayout();
    await screen.findByText('Beta');

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Order Total sort' }),
    );
    await acceptTableSettings();

    expect(sortedHeaders()).toStrictEqual([]);
  });
});

const NEWEST_FIRST: SortingState<Order> = [
  { columnKey: 'placedOn', direction: 'desc' },
];

const TOTAL_THEN_REFERENCE: SortingState<Order> = [
  { columnKey: 'orderTotal', direction: 'desc' },
  { columnKey: 'reference', direction: 'asc' },
];

const pressedOf = (command: 'Ascending' | 'Descending') =>
  screen.getByText(command).closest('button')?.getAttribute('aria-pressed');

const InitialSortSwitcher = () => {
  const [initialSorting, setInitialSorting] =
    useState<SortingState<Order>>(NEWEST_FIRST);

  return (
    <>
      <button
        onClick={() => {
          setInitialSorting(TOTAL_THEN_REFERENCE);
        }}
        type='button'
      >
        Switch
      </button>
      <Table
        columns={ORDER_COLUMNS}
        initialSorting={initialSorting}
        response={ORDERS}
      />
    </>
  );
};

const RANKS: Readonly<Record<string, number>> = { Alpha: 2, Beta: 3, Gamma: 1 };

const RANKED_COLUMNS: readonly TableColumn<Order>[] = [
  {
    dataType: 'string',
    key: 'reference',
    label: 'Reference',
    sortValue: ({ reference }) => RANKS[reference],
  },
];

describe('Table with a sort value on a column', () => {
  it.each([
    { from: 'the column menu', sort: sortColumn },
    { from: 'the column drawer', sort: sortFromColumnDrawer },
  ])('sorts by it from $from', async ({ sort }) => {
    render(<Table columns={RANKED_COLUMNS} response={ORDERS} />);

    await sort({ command: 'Ascending', label: 'Reference' });

    expect(columnValues('reference')).toStrictEqual(['Gamma', 'Alpha', 'Beta']);
  });

  it('filters the column by the value under its key', async () => {
    render(<Table columns={RANKED_COLUMNS} response={ORDERS} />);

    await filterReference('Alpha');

    expect(columnValues('reference')).toStrictEqual(['Alpha']);
  });
});

describe('Table with an initial sort', () => {
  it('marks the header, the column menu and the row order on the first render', () => {
    render(
      <Table
        columns={ORDER_COLUMNS}
        initialSorting={NEWEST_FIRST}
        response={ORDERS}
      />,
    );

    expect(ariaSortOf('Placed On')).toBe('descending');
    expect(sortedHeaders()).toStrictEqual(['descending']);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Gamma', 'Alpha']);

    openColumnActions('Placed On');

    expect(pressedOf('Descending')).toBe('true');
    expect(pressedOf('Ascending')).toBe('false');
  });

  it('carries the initial sort in the server markup', () => {
    const markup = renderToStaticMarkup(
      <Table
        columns={ORDER_COLUMNS}
        initialSorting={NEWEST_FIRST}
        response={ORDERS}
      />,
    );

    expect(markup).toContain('aria-sort="descending"');
  });

  it('applies every key in the default multiple mode', () => {
    render(
      <Table
        columns={ORDER_COLUMNS}
        initialSorting={TOTAL_THEN_REFERENCE}
        response={ORDERS}
      />,
    );

    expect(ariaSortOf('Order Total')).toBe('descending');
    expect(ariaSortOf('Reference')).toBe('ascending');
  });

  it('keeps only the first key in single mode', () => {
    render(
      <Table
        columns={ORDER_COLUMNS}
        initialSorting={TOTAL_THEN_REFERENCE}
        response={ORDERS}
        sortMode='single'
      />,
    );

    expect(ariaSortOf('Order Total')).toBe('descending');
    expect(ariaSortOf('Reference')).toBe('none');
    expect(sortedHeaders()).toStrictEqual(['descending']);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Gamma', 'Alpha']);
  });

  it('returns the rows to their given order when the sort is cleared', async () => {
    render(
      <Table
        columns={ORDER_COLUMNS}
        initialSorting={NEWEST_FIRST}
        response={ORDERS}
      />,
    );

    expect(columnValues('reference')).toStrictEqual(['Beta', 'Gamma', 'Alpha']);

    await sortColumn({ command: 'Clear Sorting', label: 'Placed On' });

    expect(sortedHeaders()).toStrictEqual([]);
    expect(columnValues('reference')).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('keeps the reader’s sort when the initial sort changes after mount', async () => {
    render(<InitialSortSwitcher />);

    await sortColumn({ command: 'Ascending', label: 'Reference' });
    fireEvent.click(screen.getByRole('button', { name: 'Switch' }));
    await settle();

    expect(ariaSortOf('Placed On')).toBe('descending');
    expect(ariaSortOf('Reference')).toBe('ascending');
    expect(ariaSortOf('Order Total')).toBe('none');
  });

  it('keeps the sort of a stack above it, which persists its own', () => {
    render(
      <NotificationProvider>
        <TablePersistenceContext
          value={{
            columnSizing: vi.fn(),
            tableSearch: vi.fn(),
            tableSearchChange: vi.fn(),
            tableState: vi.fn(),
            uiFlags: vi.fn(),
          }}
        >
          <TableConfigProvider<Order>
            columnsState={{
              ...createEmptyColumnsState({ columns: ORDER_COLUMNS }),
              sorting: [{ columnKey: 'reference', direction: 'asc' }],
            }}
            metaState={{ persistenceKey: 'orders' }}
          >
            <TableFocusProvider>
              <FiltersDataProvider<Order> columns={[...ORDER_COLUMNS]}>
                <TableOwnStackContext value>
                  <Table<Order, readonly Order[]>
                    columns={ORDER_COLUMNS}
                    initialSorting={TOTAL_THEN_REFERENCE}
                    response={ORDERS}
                  />
                </TableOwnStackContext>
              </FiltersDataProvider>
            </TableFocusProvider>
          </TableConfigProvider>
        </TablePersistenceContext>
      </NotificationProvider>,
    );

    expect(ariaSortOf('Reference')).toBe('ascending');
    expect(ariaSortOf('Order Total')).toBe('none');
  });
});
