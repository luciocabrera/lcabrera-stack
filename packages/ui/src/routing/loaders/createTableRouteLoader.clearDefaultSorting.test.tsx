// @vitest-environment jsdom

import type { PaginatedQuery } from '@lcabrera/api/http/http.types';
import type { ActionFunctionArgs } from 'react-router';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState, TableColumn } from '#ui/components/Table';

import { TableLayout } from '#ui/components/Table/TableLayout';
import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { useTableRoutePage } from '#ui/hooks/useTableRoutePage.hook';

import { action } from '../actions/persist-cookie.action';
import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from './createTableRouteLoader.util';

type Page = {
  readonly data: readonly Row[];
  readonly hasMore: boolean;
  readonly total: number;
};

type Row = {
  readonly createdAt: string;
  readonly id: number;
  readonly name: string;
};

const ROWS: readonly Row[] = [
  { createdAt: '2026-01-01', id: 1, name: 'first' },
  { createdAt: '2026-03-01', id: 2, name: 'second' },
  { createdAt: '2026-02-01', id: 3, name: 'third' },
];

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'string', key: 'createdAt', label: 'Created' },
];

const DEFAULT_SORTING: SortingState<Row> = [
  { columnKey: 'createdAt', direction: 'desc' },
];

const sortRows = (sorting: SortingState<Row>) =>
  ROWS.toSorted((left, right) =>
    sorting.reduce((order, { columnKey, direction }) => {
      if (order !== 0 || columnKey === 'actions') return order;

      const key = columnKey as keyof Row;
      const delta = String(left[key]).localeCompare(String(right[key]));

      return direction === 'desc' ? -delta : delta;
    }, 0),
  );

const fetchNextPage = vi.fn<(query: PaginatedQuery) => Promise<Page>>(
  async () => ({ data: [], hasMore: false, total: ROWS.length }),
);

const RouteView = () => {
  const { onLoadMore, ...page } = useTableRoutePage<Row, Page>({
    fetchPage: fetchNextPage,
  });

  const loadNextPage = () => {
    void onLoadMore?.({ limit: 50, skip: ROWS.length });
  };

  return (
    <NotificationProvider>
      <TableLayout<Row, Page>
        {...page}
        dataSelector={(response) => response.data}
        dataTotalSelector={(response) => response.total}
      />
      <button onClick={loadNextPage} type='button'>
        Load next page
      </button>
    </NotificationProvider>
  );
};

const sameOriginAction = async ({ request }: ActionFunctionArgs) =>
  action({
    request: new Request(request.url, {
      body: await request.formData(),
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      method: 'POST',
    }),
  } as ActionFunctionArgs);

const renderRoute = async ({
  defaultSorting,
  url = '/rows',
}: {
  readonly defaultSorting?: SortingState<Row>;
  readonly url?: string;
} = {}) => {
  const fetchPage = vi.fn(
    async ({
      effectiveSorting,
    }: {
      readonly effectiveSorting: SortingState<Row>;
    }) => ({
      data: sortRows(effectiveSorting),
      hasMore: false,
      total: ROWS.length,
    }),
  );
  const router = createMemoryRouter(
    [
      {
        element: <RouteView />,
        loader: createTableRouteLoader<Row, Page>({
          appId: 'test-app',
          columns: COLUMNS,
          ...(defaultSorting !== undefined && { defaultSorting }),
          fetchPage,
          persistenceKey: 'rows',
          tableName: 'rows',
          title: { plural: 'Rows', singular: 'Row' },
        }),
        path: '/rows',
        shouldRevalidate: shouldRevalidatePersistCookieAction,
      },
      { action: sameOriginAction, path: PERSIST_COOKIE_ACTION },
    ],
    { initialEntries: [url] },
  );

  await act(async () => {
    render(<RouterProvider router={router} />);
  });
  await waitFor(() => {
    expect(screen.getAllByTestId('table-body-cell')).not.toHaveLength(0);
  });

  return { fetchPage, router };
};

const headerSort = (label: string) =>
  screen
    .getAllByRole('columnheader')
    .find((header) => header.textContent.includes(label))
    ?.getAttribute('aria-sort');

const renderedNames = () =>
  screen
    .getAllByTestId('table-body-cell')
    .map((cell) => cell.textContent)
    .filter((text) => ROWS.some(({ name }) => name === text));

const isTableLoading = () =>
  screen.getByTestId('table').getAttribute('aria-rowcount') === '-1';

const clearSortOn = async (label: string) => {
  fireEvent.click(
    screen.getByRole('button', { name: `${label} column actions` }),
  );
  fireEvent.click(
    await within(document.body).findByRole('button', {
      hidden: true,
      name: 'Clear Sorting',
    }),
  );
};

const settle = async (router: ReturnType<typeof createMemoryRouter>) => {
  await waitFor(() => {
    expect(router.state.navigation.state).toBe('idle');
    expect(
      router.state.fetchers
        .values()
        .every((fetcher) => fetcher.state === 'idle'),
    ).toBe(true);
  });
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });
};

const nextPageSorting = async () => {
  fetchNextPage.mockClear();
  fireEvent.click(screen.getByRole('button', { name: 'Load next page' }));
  await waitFor(() => {
    expect(fetchNextPage).toHaveBeenCalledTimes(1);
  });

  return fetchNextPage.mock.calls[0]?.[0].sorting;
};

beforeAll(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: () => {},
    scrollTo: () => {},
    showPopover: () => {},
  });
});

afterEach(() => {
  cleanup();
  fetchNextPage.mockClear();
});

describe('clearing a sort on a route with a defaultSorting', () => {
  it('opens in the default order, with the header showing it', async () => {
    await renderRoute({ defaultSorting: DEFAULT_SORTING });

    expect(headerSort('Created')).toBe('descending');
    expect(renderedNames()).toStrictEqual(['second', 'third', 'first']);
    expect(await nextPageSorting()).toStrictEqual([
      { columnKey: 'createdAt', direction: 'desc' },
      { columnKey: 'id', direction: 'asc' },
    ]);
  });

  it('records the cleared default in the URL and re-reads in key order', async () => {
    const { fetchPage, router } = await renderRoute({
      defaultSorting: DEFAULT_SORTING,
    });

    await clearSortOn('Created');
    await settle(router);

    expect
      .soft(new URLSearchParams(router.state.location.search).get('sorting'))
      .toBe('{}');
    expect.soft(fetchPage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        effectiveSorting: [{ columnKey: 'id', direction: 'asc' }],
      }),
    );
    expect.soft(headerSort('Created')).toBe('none');
    expect.soft(renderedNames()).toStrictEqual(['first', 'second', 'third']);
    expect.soft(isTableLoading()).toBe(false);
    expect
      .soft(await nextPageSorting())
      .toStrictEqual([{ columnKey: 'id', direction: 'asc' }]);
  });

  it('keeps a cleared user sort cleared rather than falling back to the default', async () => {
    const { router } = await renderRoute({
      defaultSorting: DEFAULT_SORTING,
      url: `/rows?sorting=${encodeURIComponent('{"name":"asc"}')}`,
    });

    expect.soft(headerSort('Name')).toBe('ascending');

    await clearSortOn('Name');
    await settle(router);

    expect
      .soft(new URLSearchParams(router.state.location.search).get('sorting'))
      .toBe('{}');
    expect.soft(headerSort('Created')).toBe('none');
    expect.soft(headerSort('Name')).toBe('none');
    expect.soft(renderedNames()).toStrictEqual(['first', 'second', 'third']);
    expect.soft(isTableLoading()).toBe(false);
    expect
      .soft(await nextPageSorting())
      .toStrictEqual([{ columnKey: 'id', direction: 'asc' }]);
  });

  it('drops the param on a route with no default, as before', async () => {
    const { router } = await renderRoute({
      url: `/rows?sorting=${encodeURIComponent('{"name":"asc"}')}`,
    });

    await clearSortOn('Name');
    await settle(router);

    expect(router.state.location.search).toBe('');
    expect(headerSort('Name')).toBe('none');
    expect(renderedNames()).toStrictEqual(['first', 'second', 'third']);
    expect(isTableLoading()).toBe(false);
  });
});
