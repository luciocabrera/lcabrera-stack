// @vitest-environment jsdom

import type { createMemoryRouter, RouteObject } from 'react-router';

import { cleanup, fireEvent, screen, within } from '@testing-library/react';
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

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { createStaticFilterOptions } from '#ui/utils/filters';
import { hydrateRouteMarkup } from '#ui/utils/tests/hydrateRouteMarkup.util';
import { persistCookieAsSameOrigin } from '#ui/utils/tests/persistCookieAsSameOrigin.util';
import { queryStaticRoute } from '#ui/utils/tests/queryStaticRoute.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { settleRouter } from '#ui/utils/tests/settleRouter.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';
import { TableRouteTestView } from '#ui/utils/tests/tableRouteTestView.util';

import type { TableRouteLoaderData } from './createTableRouteLoader.util';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from './createTableRouteLoader.util';

type DefaultFilters = NonNullable<
  Parameters<typeof createTableRouteLoader<Row, Page>>[0]['defaultFilters']
>;

type Page = {
  readonly data: readonly Row[];
  readonly total: number;
};

type Router = ReturnType<typeof createMemoryRouter>;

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

const EVERY_NAME = ['first', 'second', 'third'];

const ROUTE_ID = 'rows';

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

const createRoutes = (defaultFilters?: DefaultFilters): RouteObject[] => [
  {
    element: <TableRouteTestView<Row> />,
    id: ROUTE_ID,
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
  { action: persistCookieAsSameOrigin, path: PERSIST_COOKIE_ACTION },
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

const releases: (() => void)[] = [];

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
  const served = await queryStaticRoute({
    ...(cookie !== undefined && { cookie }),
    routeId: ROUTE_ID,
    routes,
    url: `http://localhost/rows${search}`,
  });
  const loaderData = served.loaderData as TableRouteLoaderData<Row, Page>;

  renderServerMarkup(served.tree).remove();
  await loaderData.dataPromise;

  const container = renderServerMarkup(served.tree);

  releases.push(() => {
    container.remove();
  });

  return { container, loaderData, routes, search };
};

const hydrate = async ({
  container,
  loaderData,
  routes,
  search,
}: Awaited<ReturnType<typeof renderOnServer>>) => {
  const hydrated = await hydrateRouteMarkup({
    container,
    initialEntry: `/rows${search}`,
    loaderData,
    routeId: ROUTE_ID,
    routes,
  });

  releases.push(hydrated.unmount);

  return hydrated;
};

const renderedNames = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>('td[data-column-key="name"]')].map(
    (cell) => cell.textContent,
  );

const statusFilterItem = (root: ParentNode) =>
  root.querySelector('[data-testid="filter-item-status"]');

const activeFiltersHeading = (root: HTMLElement) =>
  /Active Filters \(\d+\)/u.exec(root.textContent)?.[0];

const filtersParamOf = (router: Router) =>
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
  fireEvent.click(await screen.findByText('All settings'));
  fireEvent.click(await screen.findByRole('tab', { name: 'Filters' }));
};

const accept = async (router: Router) => {
  await settleRouter(router);
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
};

const readRemovalAcrossReload = async (router: Router) => {
  await settleRouter(router);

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
    names: EVERY_NAME,
  },
};

beforeAll(() => {
  stubResizeObserver();
  stubPopoverAndDialog();
});

afterAll(() => {
  vi.unstubAllGlobals();
});

afterEach(() => {
  fetchPage.mockClear();
  for (const release of releases.splice(0)) release();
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
      afterRemove: { ...REMOVED.afterRemove, names: EVERY_NAME },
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
    await settleRouter(router);

    expect(filtersParamOf(router)).toBeNull();
    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({});
    expect(renderedNames(document.body)).toStrictEqual(EVERY_NAME);
  });
});
