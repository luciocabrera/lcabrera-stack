// @vitest-environment jsdom

import type { PaginatedQuery } from '@lcabrera/api/http/http.types';

import { cleanup, render } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table';
import type {
  TableCellPalette,
  TableCellRenderer,
} from '#ui/components/Table/Table.types';
import type { TableLayoutProps } from '#ui/components/Table/TableLayout/TableLayout.types';

import { TableRouteView } from './TableRouteView.component';

type Response = {
  readonly data: readonly Row[];
  readonly error?: { readonly kind: 'db-canceled'; readonly message: string };
  readonly hasMore: boolean;
  readonly total?: number;
};

type Row = {
  readonly order_id: number;
  readonly order_status: string;
};

const { tableLayoutMock, useLoaderDataMock } = vi.hoisted(() => ({
  tableLayoutMock: vi.fn(),
  useLoaderDataMock: vi.fn(),
}));

vi.mock('react-router', () => ({ useLoaderData: useLoaderDataMock }));

vi.mock('#ui/components/Table/TableLayout', () => ({
  TableLayout: (props: TableLayoutProps<Row, Response>) => {
    tableLayoutMock(props);
    return <div data-testid='table-layout' />;
  },
}));

const columns: TableColumn<Row>[] = [
  { isPrimaryKey: true, key: 'order_id', label: 'order_id' },
];

const dataPromise = Promise.resolve<Response>({ data: [], hasMore: false });
const metaState = { title: 'Orders' };

const loaderData = {
  columnsState: {
    columnFilters: {},
    columnOrder: [],
    columnPinning: { left: [], right: [] },
    columns,
    columnSizing: {},
    columnVisibility: new Set(),
    sorting: [],
  },
  dataPromise,
  groupingState: {
    aggregates: [],
    keys: [],
    mode: 'flat' as const,
    periods: {},
    shares: [],
    totalsPlacement: 'last' as const,
  },
  key: '',
  metaState,
};

const lastProps = () =>
  tableLayoutMock.mock.calls.at(-1)?.[0] as TableLayoutProps<Row, Response>;

const fetchPage = vi.fn<(query: PaginatedQuery) => Promise<Response>>(
  async () => ({ data: [], hasMore: false }),
);

beforeEach(() => {
  useLoaderDataMock.mockReset();
  useLoaderDataMock.mockReturnValue(loaderData);
});

afterEach(cleanup);

describe('TableRouteView', () => {
  it('forwards the loader state to TableLayout', () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    const props = lastProps();
    expect(props.columnsState).toBe(loaderData.columnsState);
    expect(props.dataPromise).toBe(dataPromise);
    expect(props.groupingState).toBe(loaderData.groupingState);
    expect(props.metaState).toBe(metaState);
  });

  it('defaults dataSelector to the response rows', () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    const rows = [{ order_id: 1, order_status: 'new' }];
    expect(
      lastProps().dataSelector?.({ data: rows, hasMore: false }),
    ).toStrictEqual(rows);
  });

  it('defaults dataTotalSelector to the response total', () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    expect(
      lastProps().dataTotalSelector?.({ data: [], hasMore: false, total: 7 }),
    ).toBe(7);
    expect(
      lastProps().dataTotalSelector?.({ data: [], hasMore: false }),
    ).toBeUndefined();
  });

  it('defaults dataErrorSelector to the response error', () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    const error = { kind: 'db-canceled', message: 'Cancelled.' } as const;

    expect(
      lastProps().dataErrorSelector?.({ data: [], error, hasMore: false }),
    ).toBe(error);
    expect(
      lastProps().dataErrorSelector?.({ data: [], hasMore: false }),
    ).toBeUndefined();
  });

  it('lets a caller override both selectors', () => {
    render(
      <TableRouteView<Row, Response>
        dataSelector={() => []}
        dataTotalSelector={() => 99}
        fetchPage={fetchPage}
      />,
    );

    expect(lastProps().dataTotalSelector?.({ data: [], hasMore: false })).toBe(
      99,
    );
  });

  it('wires onLoadMore to the supplied fetcher', async () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    await lastProps().onLoadMore?.({ limit: 50, skip: 50 });

    expect(fetchPage).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 50, skip: 50 }),
    );
  });

  it('forwards actions through to TableLayout', () => {
    render(
      <TableRouteView<Row, Response>
        actions={<button type='button'>Add</button>}
        fetchPage={fetchPage}
      />,
    );

    expect(lastProps().actions).toBeDefined();
  });

  it('forwards the layout choice to TableLayout', () => {
    render(
      <TableRouteView<Row, Response>
        compactBelow='56rem'
        compactLayout='cards'
        features={{ columnMenu: true }}
        fetchPage={fetchPage}
        layout='static'
        shouldFillHeight
        viewSwitchKey='orders'
      />,
    );

    expect(lastProps()).toMatchObject({
      compactBelow: '56rem',
      compactLayout: 'cards',
      features: { columnMenu: true },
      layout: 'static',
      shouldFillHeight: true,
      viewSwitchKey: 'orders',
    });
  });

  it('forwards cellRenderers and cellPalette to TableLayout unchanged', () => {
    const cellRenderers: readonly TableCellRenderer[] = [
      {
        kind: 'status',
        params: {
          '~standard': {
            validate: () => ({ value: {} }),
            vendor: 'test',
            version: 1,
          },
        },
        render: () => <span />,
      },
    ];
    const cellPalette: TableCellPalette = {
      held: {
        dark: { background: '#300', text: '#fff' },
        light: { background: '#fcc', text: '#000' },
      },
    };

    render(
      <TableRouteView<Row, Response>
        cellPalette={cellPalette}
        cellRenderers={cellRenderers}
        fetchPage={fetchPage}
      />,
    );

    expect(lastProps().cellRenderers).toBe(cellRenderers);
    expect(lastProps().cellPalette).toBe(cellPalette);
  });

  it('passes no cellRenderers or cellPalette when given none', () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    expect(lastProps().cellRenderers).toBeUndefined();
    expect(lastProps().cellPalette).toBeUndefined();
  });

  it('shapes the request from the loader meta rather than from a prop', async () => {
    useLoaderDataMock.mockReturnValue({
      ...loaderData,
      metaState: { ...metaState, isServerFilterEnabled: true },
    });
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    await lastProps().onLoadMore?.({ limit: 50, skip: 50 });

    expect(fetchPage).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: loaderData.columnsState.columnFilters,
      }),
    );
  });

  it('loads more from the page path the loader declares when given no fetcher', () => {
    useLoaderDataMock.mockReturnValue({
      ...loaderData,
      metaState: { ...metaState, pagePath: '/rows/page' },
    });
    render(<TableRouteView<Row, Response> />);

    expect(lastProps().onLoadMore).toBeTypeOf('function');
  });

  it('renders a single page when neither a fetcher nor a page path is given', () => {
    render(<TableRouteView<Row, Response> />);

    expect(lastProps().onLoadMore).toBeUndefined();
  });

  it('sends no filter when the loader meta declares no capability', async () => {
    render(<TableRouteView<Row, Response> fetchPage={fetchPage} />);

    await lastProps().onLoadMore?.({ limit: 50, skip: 50 });

    expect(fetchPage.mock.calls[0]?.[0]?.filter).toBeUndefined();
  });
});
