// @vitest-environment jsdom

import type { ActionFunctionArgs, RouteObject } from 'react-router';

import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  createMemoryRouter,
  createStaticHandler,
  createStaticRouter,
  RouterProvider,
  StaticRouterProvider,
} from 'react-router';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { ColumnFiltersState, TableColumn } from '#ui/components/Table';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { TableLayout } from '#ui/components/Table/TableLayout';
import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { useTableRoutePage } from '#ui/hooks/useTableRoutePage.hook';
import { createStaticFilterOptions } from '#ui/utils/filters';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { TableRouteLoaderData } from './createTableRouteLoader.util';

import { action } from '../actions/persist-cookie.action';
import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from './createTableRouteLoader.util';

type DefaultFilters = NonNullable<
  Parameters<typeof createTableRouteLoader<Row, Page>>[0]['defaultFilters']
>;

type Page = {
  readonly data: readonly Row[];
  readonly total: number;
};

type Row = {
  readonly id: number;
  readonly name: string;
  readonly status: string;
};

const ROWS: readonly Row[] = [
  { id: 1, name: 'first', status: 'confirmed' },
  { id: 2, name: 'second', status: 'cancelled' },
  { id: 3, name: 'third', status: 'confirmed' },
];

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'string', key: 'name', label: 'Name' },
  {
    dataType: 'string',
    key: 'status',
    label: 'Status',
    ...createStaticFilterOptions([
      { label: 'Confirmed', value: 'confirmed' },
      { label: 'Cancelled', value: 'cancelled' },
    ]),
  },
];

const DEFAULT_FILTERS: DefaultFilters = {
  status: { operator: 'equals', type: 'select', values: ['confirmed'] },
};

const ROUTE_URL = 'http://localhost/rows';

const matches = ({
  filter,
  key,
  row,
}: {
  readonly filter: ColumnFilter;
  readonly key: string;
  readonly row: Row;
}) =>
  filter.type !== 'select' ||
  (filter.values ?? []).includes(String(row[key as keyof Row]));

const fetchPage = vi.fn(
  async ({ filters }: { readonly filters: ColumnFiltersState<Row> }) => {
    const data = ROWS.filter((row) =>
      Object.entries(filters).every(([key, filter]) =>
        matches({ filter, key, row }),
      ),
    );

    return { data, total: data.length };
  },
);

const RouteView = () => (
  <GlobalSettingsProvider initialSettings={INITIAL_GLOBAL_SETTINGS}>
    <NotificationProvider>
      <TableLayout<Row, Page>
        {...useTableRoutePage<Row, Page>()}
        dataSelector={(response) => response.data}
        dataTotalSelector={(response) => response.total}
      />
    </NotificationProvider>
  </GlobalSettingsProvider>
);

const sameOriginAction = async ({ request }: ActionFunctionArgs) =>
  action({
    request: new Request(request.url, {
      body: await request.formData(),
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      method: 'POST',
    }),
  } as ActionFunctionArgs);

const createRoutes = (defaultFilters?: DefaultFilters): RouteObject[] => [
  {
    element: <RouteView />,
    id: 'rows',
    loader: createTableRouteLoader<Row, Page>({
      appId: 'test-app',
      columns: COLUMNS,
      ...(defaultFilters !== undefined && { defaultFilters }),
      fetchPage,
      persistenceKey: 'rows',
      tableName: 'rows',
      title: { plural: 'Rows', singular: 'Row' },
    }),
    path: '/rows',
    shouldRevalidate: shouldRevalidatePersistCookieAction,
  },
  { action: sameOriginAction, path: PERSIST_COOKIE_ACTION },
];

const FILTERS_DRAWER_COOKIE = `table-state-test-app-rows-uiFlags=${encodeURIComponent(
  JSON.stringify({
    value: {
      isTableSettingsOpen: true,
      tableSettingsExpandedFilters: ['status'],
      tableSettingsSelectedTab: 'filters',
    },
    version: 1,
  }),
)}`;

const renderOnServer = async ({
  cookie,
  defaultFilters,
  search = '',
}: {
  readonly cookie?: string;
  readonly defaultFilters?: DefaultFilters;
  readonly search?: string;
}) => {
  const routes = createRoutes(defaultFilters);
  const handler = createStaticHandler(routes);
  const context = await handler.query(
    new Request(`${ROUTE_URL}${search}`, {
      headers: cookie === undefined ? undefined : { cookie },
    }),
  );

  if (context instanceof Response) {
    throw new TypeError('the route answered with a Response, not route data');
  }

  const tree = (
    <StaticRouterProvider
      context={context}
      hydrate={false}
      router={createStaticRouter(handler.dataRoutes, context)}
    />
  );
  const loaderData = context.loaderData.rows as TableRouteLoaderData<Row, Page>;

  renderToString(tree);
  await loaderData.dataPromise;

  const container = document.createElement('div');

  container.innerHTML = renderToString(tree);
  document.body.append(container);

  return { container, loaderData, routes, search };
};

const unmounts: (() => void)[] = [];

const hydrate = async ({
  container,
  loaderData,
  routes,
  search,
}: Awaited<ReturnType<typeof renderOnServer>>) => {
  const { dataPromise, ...serializable } = loaderData;
  const router = createMemoryRouter(routes, {
    hydrationData: {
      loaderData: {
        rows: {
          ...structuredClone(serializable),
          dataPromise: Promise.resolve(await dataPromise),
        },
      },
    },
    initialEntries: [`/rows${search}`],
  });
  const hydrated = await hydrateServerMarkup({
    container,
    tree: <RouterProvider router={router} />,
  });

  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });
  unmounts.push(hydrated.unmount);

  return { ...hydrated, router };
};

const renderedNames = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>('td[data-column-key="name"]')].map(
    (cell) => cell.textContent,
  );

const statusFilterItem = (root: ParentNode) =>
  root.querySelector('[data-testid="filter-item-status"]');

const activeFiltersHeading = (root: HTMLElement) =>
  /Active Filters \(\d+\)/u.exec(root.textContent)?.[0];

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

const filtersParamOf = (router: ReturnType<typeof createMemoryRouter>) =>
  new URLSearchParams(router.state.location.search).get('filters');

const openStatusColumnFilter = async () => {
  fireEvent.click(
    screen.getByRole('button', { name: 'Status column actions' }),
  );
  fireEvent.click(await screen.findByText('Manage Column'));
  fireEvent.click(await screen.findByRole('tab', { name: 'Filter' }));
};

const openTableFilters = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
  fireEvent.click(await screen.findByRole('tab', { name: 'Filters' }));
};

const accept = async (router: ReturnType<typeof createMemoryRouter>) => {
  await settle(router);
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
};

const readRemovalAcrossReload = async (
  router: ReturnType<typeof createMemoryRouter>,
) => {
  await settle(router);

  const afterRemove = {
    filtersParam: filtersParamOf(router),
    lastRead: fetchPage.mock.calls.at(-1)?.[0].filters,
    names: renderedNames(document.body),
  };
  const reloaded = await renderOnServer({
    cookie: FILTERS_DRAWER_COOKIE,
    defaultFilters: DEFAULT_FILTERS,
    search: router.state.location.search,
  });

  return {
    afterRemove,
    reload: {
      activeFilters: activeFiltersHeading(reloaded.container),
      filterItem: statusFilterItem(reloaded.container),
      lastRead: fetchPage.mock.calls.at(-1)?.[0].filters,
      names: renderedNames(reloaded.container),
    },
  };
};

const REMOVED = {
  afterRemove: { filtersParam: '{}', lastRead: {} },
  reload: {
    activeFilters: 'Active Filters (0)',
    filterItem: null,
    lastRead: {},
    names: ['first', 'second', 'third'],
  },
};

const dialogs = mockDialogElement();

afterAll(() => {
  dialogs.restore();
  vi.unstubAllGlobals();
});

beforeAll(() => {
  stubResizeObserver();
  Object.assign(HTMLElement.prototype, {
    hidePopover: () => {},
    scrollTo: () => {},
    showPopover: () => {},
  });
});

afterEach(() => {
  fetchPage.mockClear();
  for (const unmount of unmounts.splice(0)) unmount();
  for (const container of document.body.querySelectorAll('div')) {
    container.remove();
  }
  cleanup();
});

describe('a route-loaded table with defaultFilters', () => {
  it('reads the first page through the default and renders it as an active filter on the server', async () => {
    const rendered = await renderOnServer({
      cookie: FILTERS_DRAWER_COOKIE,
      defaultFilters: DEFAULT_FILTERS,
    });

    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual(
      DEFAULT_FILTERS,
    );
    expect(renderedNames(rendered.container)).toStrictEqual(['first', 'third']);
    expect(activeFiltersHeading(rendered.container)).toBe('Active Filters (1)');
    expect(statusFilterItem(rendered.container)?.textContent).toContain(
      'Confirmed',
    );
  });

  it('hydrates with the default still active, matching the server', async () => {
    const rendered = await renderOnServer({
      cookie: FILTERS_DRAWER_COOKIE,
      defaultFilters: DEFAULT_FILTERS,
    });
    const { onRecoverableError } = await hydrate(rendered);

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(renderedNames(rendered.container)).toStrictEqual(['first', 'third']);
    expect(
      within(screen.getByTestId('filter-item-status')).getByRole('button', {
        name: 'Remove Confirmed',
      }),
    ).not.toBeNull();
  });

  it('shows the default as a chip in the column settings', async () => {
    await hydrate(await renderOnServer({ defaultFilters: DEFAULT_FILTERS }));
    await openStatusColumnFilter();

    expect(
      await screen.findByRole('button', { name: 'Remove Confirmed' }),
    ).not.toBeNull();
  });

  it('records removing the default in the column settings, and a reload keeps it removed', async () => {
    const { router } = await hydrate(
      await renderOnServer({ defaultFilters: DEFAULT_FILTERS }),
    );

    await openStatusColumnFilter();
    const [clear] = await screen.findAllByRole('button', {
      name: 'Clear Filter',
    });

    if (clear === undefined) throw new Error('no Clear Filter in the drawer');

    fireEvent.click(clear);
    await accept(router);

    const { afterRemove, reload } = await readRemovalAcrossReload(router);

    expect({
      filtersParam: afterRemove.filtersParam,
      lastRead: afterRemove.lastRead,
      reload,
    }).toStrictEqual({ ...REMOVED.afterRemove, reload: REMOVED.reload });
  });

  it('records removing the default in the table settings, and a reload keeps it removed', async () => {
    const { router } = await hydrate(
      await renderOnServer({ defaultFilters: DEFAULT_FILTERS }),
    );

    await openTableFilters();
    fireEvent.click(
      await screen.findByRole('button', { name: 'Remove Status filter' }),
    );
    await accept(router);

    expect(await readRemovalAcrossReload(router)).toStrictEqual({
      ...REMOVED,
      afterRemove: {
        ...REMOVED.afterRemove,
        names: ['first', 'second', 'third'],
      },
    });
  });

  it('drops the param when the last filter is removed on a route without a default, as before', async () => {
    const { router } = await hydrate(
      await renderOnServer({
        search: `?filters=${encodeURIComponent('{"status":["confirmed"]}')}`,
      }),
    );

    expect(renderedNames(document.body)).toStrictEqual(['first', 'third']);

    await openTableFilters();
    fireEvent.click(
      await screen.findByRole('button', { name: 'Remove Status filter' }),
    );
    await accept(router);
    await settle(router);

    expect(filtersParamOf(router)).toBeNull();
    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({});
    expect(renderedNames(document.body)).toStrictEqual([
      'first',
      'second',
      'third',
    ]);
  });
});
