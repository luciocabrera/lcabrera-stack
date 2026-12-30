// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { SortingState, TableColumn } from '#ui/components/Table';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { persistCookieAsSameOrigin } from '#ui/utils/tests/persistCookieAsSameOrigin.util';
import { settleRouter } from '#ui/utils/tests/settleRouter.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';
import { TableRouteTestView } from '#ui/utils/tests/tableRouteTestView.util';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from './createTableRouteLoader.util';

type Page = {
  readonly data: readonly Row[];
  readonly total: number;
};

type Router = ReturnType<typeof createMemoryRouter>;

type Row = {
  readonly city: string;
  readonly created: string;
  readonly id: number;
  readonly name: string;
};

const ROWS: readonly Row[] = [
  { city: 'Oslo', created: '2026-01-01', id: 1, name: 'first' },
  { city: 'Lima', created: '2026-03-01', id: 2, name: 'second' },
  { city: 'Oslo', created: '2026-02-01', id: 3, name: 'third' },
];

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'string', key: 'city', label: 'City' },
  { dataType: 'string', key: 'created', label: 'Created' },
];

const STARTING_ORDER: SortingState<Row> = [
  { columnKey: 'created', direction: 'desc' },
];

const LONGER_ORDER: SortingState<Row> = [
  { columnKey: 'city', direction: 'asc' },
  { columnKey: 'created', direction: 'desc' },
];

const fetchPage = vi.fn<
  (args: { readonly effectiveSorting: SortingState<Row> }) => Promise<Page>
>(async () => ({ data: ROWS, total: ROWS.length }));

const createLoader = (defaultSorting?: SortingState<Row>) =>
  createTableRouteLoader<Row, Page>({
    appId: 'test-app',
    columns: COLUMNS,
    fetchPage,
    persistenceKey: 'rows',
    tableName: 'rows',
    title: { plural: 'Rows', singular: 'Row' },
    ...(defaultSorting !== undefined && { defaultSorting }),
  });

const open = async ({
  defaultSorting,
  url = '/rows',
}: {
  readonly defaultSorting?: SortingState<Row>;
  readonly url?: string;
}) => {
  const tableRoute = {
    element: <TableRouteTestView<Row> />,
    loader: createLoader(defaultSorting),
    path: '/rows',
    shouldRevalidate: shouldRevalidatePersistCookieAction,
  };
  const actionRoute = {
    action: persistCookieAsSameOrigin,
    path: PERSIST_COOKIE_ACTION,
  };
  const router = createMemoryRouter([tableRoute, actionRoute], {
    initialEntries: [url],
  });

  await act(async () => {
    render(<RouterProvider router={router} />);
  });
  await screen.findAllByTestId('table-body-cell');

  return router;
};

const sortingParam = (router: Router) =>
  new URLSearchParams(router.state.location.search).get('sorting');

const urlOf = ({ pathname, search }: Router['state']['location']) =>
  `${pathname}${search}`;

const press = (label: string) => {
  fireEvent.click(screen.getByRole('button', { name: label }));
};

const openColumnMenu = (label: string) => {
  press(`${label} column actions`);
};

const pickFromMenu = (args: {
  readonly direction: string;
  readonly label: string;
}) => {
  openColumnMenu(args.label);
  fireEvent.click(
    screen.getByRole('button', { hidden: true, name: args.direction }),
  );
};

const openColumnSettings = async (label: string) => {
  openColumnMenu(label);
  fireEvent.click(await screen.findByText('Manage Column'));
};

const openTableSorting = async () => {
  press('Table settings');
  fireEvent.click(await screen.findByRole('tab', { name: 'Sorting' }));

  return within(await screen.findByRole('tabpanel', { name: 'Sorting' }));
};

const accept = async (router: Router) => {
  await settleRouter(router);
  press('Accept');
  await settleRouter(router);
};

beforeAll(() => {
  stubResizeObserver();
  stubPopoverAndDialog();
});

afterAll(() => {
  vi.unstubAllGlobals();
});

afterEach(() => {
  cleanup();
  fetchPage.mockClear();
});

describe('the starting order of a route with defaultSorting', () => {
  it('gives way to a pressed header, and the next one is added behind it', async () => {
    const router = await open({ defaultSorting: STARTING_ORDER });

    press('Name');
    await settleRouter(router);
    expect(sortingParam(router)).toBe('{"name":"asc"}');
    expect(fetchPage.mock.calls.at(-1)?.[0].effectiveSorting).toStrictEqual([
      { columnKey: 'name', direction: 'asc' },
      { columnKey: 'id', direction: 'asc' },
    ]);

    press('City');
    await settleRouter(router);
    expect(sortingParam(router)).toBe('{"name":"asc","city":"asc"}');
  });

  it('gives way to the first of two presses without waiting for the loader', async () => {
    const router = await open({ defaultSorting: STARTING_ORDER });

    press('Name');
    press('City');
    await settleRouter(router);

    expect(sortingParam(router)).toBe('{"name":"asc","city":"asc"}');
  });

  it('gives way as a whole to a pick in the column menu', async () => {
    const router = await open({ defaultSorting: LONGER_ORDER });

    pickFromMenu({ direction: 'Descending', label: 'Name' });
    await settleRouter(router);

    expect(sortingParam(router)).toBe('{"name":"desc"}');
  });

  it('stays when one of its own columns is picked, and the next pick is added behind it', async () => {
    const router = await open({ defaultSorting: LONGER_ORDER });

    press('Created');
    await settleRouter(router);
    expect(sortingParam(router)).toBe('{"city":"asc","created":"asc"}');

    press('Name');
    await settleRouter(router);
    expect(sortingParam(router)).toBe(
      '{"city":"asc","created":"asc","name":"asc"}',
    );
  });

  it('is in use again after Back to an address without a sort', async () => {
    const router = await open({ defaultSorting: STARTING_ORDER });

    await act(async () => {
      await router.navigate('/rows?sorting=%7B%22name%22%3A%22asc%22%7D');
    });
    await act(async () => {
      await router.navigate(-1);
    });
    await settleRouter(router);
    expect(sortingParam(router)).toBeNull();

    press('City');
    await settleRouter(router);
    expect(sortingParam(router)).toBe('{"city":"asc"}');
  });

  it('does not take the same sort for it when the address has it, also after a reload', async () => {
    const router = await open({ defaultSorting: STARTING_ORDER });

    press('Created');
    await settleRouter(router);
    press('Created');
    await settleRouter(router);
    expect(sortingParam(router)).toBe('{"created":"desc"}');

    const url = urlOf(router.state.location);

    cleanup();

    const reloaded = await open({ defaultSorting: STARTING_ORDER, url });

    press('Name');
    await settleRouter(reloaded);
    expect(sortingParam(reloaded)).toBe('{"created":"desc","name":"asc"}');
  });

  it('gives way to a sort picked in the column settings', async () => {
    const router = await open({ defaultSorting: LONGER_ORDER });

    await openColumnSettings('Name');
    fireEvent.click(await screen.findByRole('tab', { name: 'Sorting' }));
    fireEvent.click(
      within(
        await screen.findByRole('tabpanel', { name: 'Sorting' }),
      ).getByRole('button', { name: 'Ascending' }),
    );
    await accept(router);

    expect(sortingParam(router)).toBe('{"name":"asc"}');
  });

  it.each([
    { openSettings: () => openColumnSettings('City'), settings: 'its column' },
    { openSettings: () => openColumnSettings('Name'), settings: 'a column' },
    { openSettings: openTableSorting, settings: 'the table' },
  ])(
    'stays in use when the settings of $settings are accepted without a new sort',
    async ({ openSettings }) => {
      const router = await open({ defaultSorting: LONGER_ORDER });

      await openSettings();
      await accept(router);
      expect(sortingParam(router)).toBeNull();

      press('Name');
      await settleRouter(router);
      expect(sortingParam(router)).toBe('{"name":"asc"}');
    },
  );

  it("stays in front of a sort added in the table settings, and the list is then the reader's own", async () => {
    const router = await open({ defaultSorting: STARTING_ORDER });
    const panel = await openTableSorting();

    fireEvent.click(panel.getByRole('button', { name: 'Select a column...' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Name' }));
    fireEvent.click(await panel.findByRole('button', { name: 'Add' }));
    await accept(router);

    const written = sortingParam(router);

    expect(Object.keys(JSON.parse(written ?? '{}') as object)).toStrictEqual([
      'created',
      'name',
    ]);

    press('City');
    await settleRouter(router);
    expect(sortingParam(router)).toBe(
      `${String(written).slice(0, -1)},"city":"asc"}`,
    );
  });
});

describe('a route without defaultSorting', () => {
  it('adds each pick behind the sort in the address', async () => {
    const router = await open({
      url: `/rows?sorting=${encodeURIComponent('{"created":"desc"}')}`,
    });

    press('Name');
    await settleRouter(router);
    expect(sortingParam(router)).toBe('{"created":"desc","name":"asc"}');
  });

  it('writes the sort again when the table settings are accepted', async () => {
    const router = await open({
      url: `/rows?sorting=${encodeURIComponent('{"created":"desc"}')}`,
    });

    await openTableSorting();
    await accept(router);
    expect(sortingParam(router)).toBe('{"created":"desc"}');
  });
});
