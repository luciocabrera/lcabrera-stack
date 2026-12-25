// @vitest-environment jsdom

import type { ActionFunctionArgs, RouteObject } from 'react-router';

import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
} from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table';
import type { DataKey } from '#ui/components/Table/Table.types';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { hydrateRouteMarkup } from '#ui/utils/tests/hydrateRouteMarkup.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';
import { persistCookieAsSameOrigin } from '#ui/utils/tests/persistCookieAsSameOrigin.util';
import { queryStaticRoute } from '#ui/utils/tests/queryStaticRoute.util';
import { TableRouteTestView } from '#ui/utils/tests/tableRouteTestView.util';

import type { TableRouteLoaderData } from './createTableRouteLoader.util';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from './createTableRouteLoader.util';

type Page = {
  readonly data: readonly Row[];
  readonly total: number;
};

type Row = {
  readonly id: number;
  readonly lookup: string;
  readonly name: string;
};

const ROWS: readonly Row[] = [
  { id: 1, lookup: 'first entry', name: 'first' },
  { id: 2, lookup: 'second entry', name: 'second' },
];

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'string', key: 'lookup', label: 'Lookup' },
];

const DEFAULT_HIDDEN: readonly DataKey<Row>[] = ['id', 'lookup'];

const ROUTE_URL = 'http://localhost/rows';

const savedCookies = new Map<string, string>();

const sameOriginAction = async ({ request }: ActionFunctionArgs) => {
  const response = await persistCookieAsSameOrigin({ request });

  for (const header of response.headers.getSetCookie()) {
    const [name = '', value = ''] = (header.split(';', 1)[0] ?? '').split(
      '=',
      2,
    );

    savedCookies.set(name, value);
  }

  return response;
};

const cookieHeader = () =>
  [...savedCookies].map(([name, value]) => `${name}=${value}`).join('; ');

const createRoutes = (
  defaultColumnVisibility?: readonly DataKey<Row>[],
): RouteObject[] => [
  {
    element: <TableRouteTestView<Row> />,
    id: 'rows',
    loader: createTableRouteLoader<Row, Page>({
      appId: 'test-app',
      columns: COLUMNS,
      ...(defaultColumnVisibility !== undefined && {
        defaultColumnVisibility,
      }),
      fetchPage: async () => ({ data: ROWS, total: ROWS.length }),
      persistenceKey: 'rows',
      tableName: 'rows',
      title: { plural: 'Rows', singular: 'Row' },
    }),
    path: '/rows',
    shouldRevalidate: shouldRevalidatePersistCookieAction,
  },
  { action: sameOriginAction, path: PERSIST_COOKIE_ACTION },
];

const queryServer = async ({
  cookie,
  defaultColumnVisibility,
}: {
  readonly cookie?: string;
  readonly defaultColumnVisibility?: readonly DataKey<Row>[];
}) => {
  const routes = createRoutes(defaultColumnVisibility);
  const { loaderData, tree } = await queryStaticRoute({
    ...(cookie !== undefined && { cookie }),
    routeId: 'rows',
    routes,
    url: ROUTE_URL,
  });

  return {
    loaderData: loaderData as TableRouteLoaderData<Row, Page>,
    routes,
    tree,
  };
};

const mountMarkup = (markup: string) => {
  const container = document.createElement('div');

  container.innerHTML = markup;
  document.body.append(container);

  return container;
};

const renderShell = async (args: Parameters<typeof queryServer>[0]) => {
  const { tree } = await queryServer(args);

  return mountMarkup(renderToString(tree));
};

const renderComplete = async (args: Parameters<typeof queryServer>[0]) => {
  const server = await queryServer(args);

  renderToString(server.tree);
  await server.loaderData.dataPromise;

  return { ...server, container: mountMarkup(renderToString(server.tree)) };
};

const headerLabels = (root: ParentNode) =>
  [...root.querySelectorAll('[data-testid="table-header-label"]')].map(
    (label) => label.textContent,
  );

const bodyColumnKeys = (root: ParentNode) => [
  ...new Set(
    [...root.querySelectorAll<HTMLElement>('td[data-column-key]')].map(
      (cell) => cell.dataset.columnKey,
    ),
  ),
];

const hydrate = async ({
  container,
  loaderData,
  routes,
}: Awaited<ReturnType<typeof renderComplete>>) => {
  const snapshots: string[][] = [];
  const observer = new MutationObserver(() => {
    snapshots.push(headerLabels(container));
  });

  observer.observe(container, {
    characterData: true,
    childList: true,
    subtree: true,
  });

  const hydrated = await hydrateRouteMarkup({
    container,
    initialEntry: '/rows',
    loaderData,
    routeId: 'rows',
    routes,
  });

  observer.disconnect();
  unmounts.push(hydrated.unmount);

  return { ...hydrated, snapshots };
};

const savedVisibilityCookie = (hidden: readonly string[]) =>
  `table-state-test-app-rows-columnVisibility=${encodeURIComponent(
    JSON.stringify({ value: hidden, version: 1 }),
  )}`;

const openColumnSettings = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
  fireEvent.click(await screen.findByRole('tab', { name: 'Columns' }));
  await screen.findByTitle('Key');
};

const acceptAndRequestAgain = async (container: HTMLElement) => {
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

  await waitFor(() => {
    expect(cookieHeader()).toContain('columnVisibility');
  });

  const next = await renderComplete({
    cookie: cookieHeader(),
    defaultColumnVisibility: DEFAULT_HIDDEN,
  });

  return {
    afterAccept: headerLabels(container),
    nextRequest: headerLabels(next.container),
  };
};

const unmounts: (() => void)[] = [];

const dialogs = mockDialogElement();

afterAll(dialogs.restore);

beforeAll(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: () => {},
    scrollTo: () => {},
    showPopover: () => {},
  });
});

afterEach(() => {
  savedCookies.clear();
  for (const unmount of unmounts.splice(0)) unmount();
  for (const container of document.body.querySelectorAll('div')) {
    container.remove();
  }
  cleanup();
});

describe('a route-loaded table with defaultColumnVisibility', () => {
  it('leaves the default-hidden columns out of the server shell', async () => {
    const container = await renderShell({
      defaultColumnVisibility: DEFAULT_HIDDEN,
    });

    expect(headerLabels(container)).toStrictEqual(['Name']);
  });

  it('leaves them out of the server-rendered rows', async () => {
    const { container } = await renderComplete({
      defaultColumnVisibility: DEFAULT_HIDDEN,
    });

    expect(headerLabels(container)).toStrictEqual(['Name']);
    expect(bodyColumnKeys(container)).toStrictEqual(['name']);
  });

  it('hydrates with them still hidden, matching the server and never showing them', async () => {
    const rendered = await renderComplete({
      defaultColumnVisibility: DEFAULT_HIDDEN,
    });
    const { onRecoverableError, snapshots } = await hydrate(rendered);

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(headerLabels(rendered.container)).toStrictEqual(['Name']);
    expect(bodyColumnKeys(rendered.container)).toStrictEqual(['name']);
    expect(rendered.container.textContent).toContain('second');
    expect(
      snapshots.filter((labels) =>
        labels.some((label) => label === 'Key' || label === 'Lookup'),
      ),
    ).toStrictEqual([]);
  });

  it('renders a saved choice to show a default-hidden column on the server and after hydration', async () => {
    const rendered = await renderComplete({
      cookie: savedVisibilityCookie(['id']),
      defaultColumnVisibility: DEFAULT_HIDDEN,
    });

    expect(headerLabels(rendered.container)).toStrictEqual(['Name', 'Lookup']);

    const { onRecoverableError } = await hydrate(rendered);

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(headerLabels(rendered.container)).toStrictEqual(['Name', 'Lookup']);
  });

  it('shows every column without the option, as before', async () => {
    const rendered = await renderComplete({});

    expect(headerLabels(rendered.container)).toStrictEqual([
      'Key',
      'Name',
      'Lookup',
    ]);

    const { onRecoverableError } = await hydrate(rendered);

    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it('saves showing a default-hidden column from the settings drawer, and the next request renders it', async () => {
    const rendered = await renderComplete({
      defaultColumnVisibility: DEFAULT_HIDDEN,
    });

    await hydrate(rendered);
    await openColumnSettings();

    const keyItem = screen.getByTitle('Key').parentElement;

    if (keyItem === null) throw new Error('no Key item in the drawer');

    fireEvent.click(within(keyItem).getByRole('switch', { name: 'Show' }));

    expect(await acceptAndRequestAgain(rendered.container)).toStrictEqual({
      afterAccept: ['Key', 'Name'],
      nextRequest: ['Key', 'Name'],
    });
  });

  it('shows every column after Clear in the settings drawer, and the default does not come back', async () => {
    const rendered = await renderComplete({
      defaultColumnVisibility: DEFAULT_HIDDEN,
    });

    await hydrate(rendered);
    await openColumnSettings();

    const [clear] = screen.getAllByRole('button', {
      name: 'Clear Order, Visibility & Pinning',
    });

    if (clear === undefined) throw new Error('no Clear in the drawer');

    fireEvent.click(clear);

    expect(await acceptAndRequestAgain(rendered.container)).toStrictEqual({
      afterAccept: ['Key', 'Name', 'Lookup'],
      nextRequest: ['Key', 'Name', 'Lookup'],
    });
  });
});
