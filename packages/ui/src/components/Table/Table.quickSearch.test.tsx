// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { AppProviders } from '#ui/components/AppProviders';
import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { linkItemStyles } from '#ui/components/NavLink/NavLink.stylex';
import { NotificationCenter } from '#ui/components/NotificationCenter';
import { TableRouteView } from '#ui/components/TableRouteView/TableRouteView.component';
import { shouldRevalidatePersistCookieAction } from '#ui/routing/actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from '#ui/routing/loaders/createTableRouteLoader.util';
import { goBackInRouter } from '#ui/utils/tests/goBackInRouter.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { renderPersistedRoutes } from '#ui/utils/tests/renderPersistedRoutes.util';
import { settleRouter } from '#ui/utils/tests/settleRouter.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type {
  ColumnFiltersState,
  FilterOptionsTransport,
  TableColumn,
} from './Table.types';

import { Table } from './Table.component';

type Guest = {
  readonly city: string;
  readonly id: number;
  readonly search: string;
};

const GUESTS: readonly Guest[] = [
  { city: 'Lugo', id: 1, search: 'Ana Pardo' },
  { city: 'Vigo', id: 2, search: 'Bruno Lema' },
  { city: 'Vigo', id: 3, search: 'Anabel Rey' },
];

const COLUMNS: TableColumn<Guest>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'string', key: 'city', label: 'City' },
  { dataType: 'string', key: 'search', label: 'Guest' },
];

const QUICK_FILTERS = [{ columnKey: 'search', placeholder: 'Name' }] as const;

const contains = (value: string): ColumnFilter => ({
  operator: 'contains',
  type: 'text',
  value,
});

const isKept = ({
  filters,
  row,
}: {
  readonly filters: ColumnFiltersState<Guest>;
  readonly row: Guest;
}) =>
  Object.entries(filters).every(([key, filter]) => {
    if (filter.type !== 'text') return true;

    const hasText = row[key as 'city' | 'search']
      .toLowerCase()
      .includes(filter.value.toLowerCase());

    return filter.operator === 'contains' ? hasText : !hasText;
  });

const fetchPage = vi.fn(
  async ({ filters }: { readonly filters: ColumnFiltersState<Guest> }) => {
    const data = GUESTS.filter((row) => isKept({ filters, row }));

    return { data, total: data.length };
  },
);

const searchAllDates = vi.fn();

const ALL_DATES = {
  id: 'dates',
  label: 'Search all dates',
  onSelect: searchAllDates,
};

const EMPTY_SEARCH = {
  actions: [
    { ...ALL_DATES, icon: <svg data-testid='dates-icon' /> },
    { id: 'add', label: 'Add a guest', to: '/start' },
  ],
  message: 'This list shows this week only.',
};

const GuestsRoute = () => (
  <TableRouteView<Guest, { readonly data: readonly Guest[]; total: number }>
    emptySearch={EMPTY_SEARCH}
    features={{ settings: true, toolbar: true }}
    layout='static'
    quickFilters={QUICK_FILTERS}
  />
);

const opened: { router?: Awaited<ReturnType<typeof renderPersistedRoutes>> } =
  {};

type RenderRouteArgs = {
  readonly filterOptions?: { readonly transport: FilterOptionsTransport };
  readonly route?: ReactNode;
  readonly search?: string;
};

const renderRoute = async ({
  filterOptions,
  route = <GuestsRoute />,
  search = '',
}: RenderRouteArgs = {}) => {
  globalThis.history.pushState(null, '', '/start');
  globalThis.history.pushState(null, '', `/guests${search}`);

  const router = await renderPersistedRoutes([
    { element: <p>Start</p>, path: '/start' },
    {
      element: (
        <AppProviders>
          {route}
          <NotificationCenter />
        </AppProviders>
      ),
      loader: createTableRouteLoader<
        Guest,
        Awaited<ReturnType<typeof fetchPage>>
      >({
        appId: 'test-app',
        columns: COLUMNS,
        defaultColumnVisibility: ['search'],
        fetchPage,
        filterOptions,
        persistenceKey: 'guests',
        tableName: 'guests',
        title: { plural: 'Guests', singular: 'Guest' },
      }),
      path: '/guests',
      shouldRevalidate: shouldRevalidatePersistCookieAction,
    },
  ]);

  opened.router = router;

  return router;
};

const box = () =>
  screen.getByRole<HTMLInputElement>('searchbox', { name: 'Guest' });

const type = (value: string) => {
  fireEvent.change(box(), { target: { value } });
};

const pauseTyping = async () => {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 320);
    });
  });
};

const shownCities = () =>
  screen
    .getAllByRole('cell')
    .filter((cell) => cell.dataset.columnKey === 'city')
    .map((cell) => cell.textContent);

const savedMessage = () => screen.queryByText('Table updated');

const readFilters = (router: Awaited<ReturnType<typeof renderRoute>>) =>
  new URLSearchParams(router.state.location.search).get('filters');

const withFilters = (filters: string) =>
  `?filters=${encodeURIComponent(filters)}`;

const holdNextRows = (data: readonly Guest[]) => {
  const { promise, resolve } = Promise.withResolvers<undefined>();

  fetchPage.mockImplementationOnce(async () => {
    await promise;

    return { data: [...data], total: data.length };
  });

  return {
    arrive: () => {
      resolve(undefined);
    },
  };
};

const openFilters = async () => {
  const settings = screen.getByRole('button', { name: 'Table settings' });
  fireEvent.click(settings);
  const tab = await screen.findByRole('tab', { name: 'Filters' });
  fireEvent.click(tab);
};

const accept = async (router: Awaited<ReturnType<typeof renderRoute>>) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    await Promise.resolve();
  });
  await settleRouter(router);
};

const emptyControls = (heading: string) => [
  ...(screen
    .getByRole('heading', { name: heading })
    .closest('td')
    ?.querySelectorAll<HTMLElement>(':scope a, :scope button') ?? []),
];

const emptyActions = (heading: string) =>
  emptyControls(heading).map((control) => control.textContent);

const press = async (name: string) => {
  const control = emptyControls(
    screen.getByRole('heading', { level: 3 }).textContent,
  ).find(({ textContent }) => textContent === name);

  await act(async () => {
    control?.focus();
    control?.click();
    await Promise.resolve();
  });
};

const renderRows = (filters?: readonly { readonly columnKey: 'city' }[]) =>
  render(
    <Table<Guest, unknown>
      columns={COLUMNS}
      layout='static'
      quickFilters={filters}
      response={GUESTS}
    />,
  );

beforeAll(() => {
  stubPopoverAndDialog();
  stubResizeObserver();
});

beforeEach(() => {
  fetchPage.mockClear();
  searchAllDates.mockClear();
});

afterEach(() => {
  cleanup();
  opened.router?.dispose();
  opened.router = undefined;
});

describe('the quick search of a route-loaded table', () => {
  it('filters its hidden column once typing pauses and keeps it in the address', async () => {
    const router = await renderRoute();

    type('an');
    type('ana');
    expect(readFilters(router)).toBeNull();
    await pauseTyping();
    await settleRouter(router);

    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({
      search: contains('ana'),
    });
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(shownCities()).toStrictEqual(['Lugo', 'Vigo']);
    expect(readFilters(router)).toContain('ana');
    expect(box().value).toBe('ana');
  });

  it('searches a column whose values the loader offers as filter options', async () => {
    const router = await renderRoute({
      filterOptions: { transport: 'loader' },
    });

    type('bruno');
    await pauseTyping();
    await settleRouter(router);

    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({
      search: contains('bruno'),
    });
    expect(shownCities()).toStrictEqual(['Vigo']);
  });

  it('adds one history step for a search, however often it changes, and shows no saved message', async () => {
    const router = await renderRoute();

    type('ana');
    await pauseTyping();
    await settleRouter(router);
    type('anab');
    await pauseTyping();
    await settleRouter(router);

    expect(shownCities()).toStrictEqual(['Vigo']);
    expect(savedMessage()).toBeNull();

    await goBackInRouter(router);

    expect(router.state.location.pathname).toBe('/guests');
    expect(readFilters(router)).toBeNull();
    expect(box().value).toBe('');

    await goBackInRouter(router);

    expect(router.state.location.pathname).toBe('/start');
  });

  it('refines a search in place when the text was typed while it loaded', async () => {
    const router = await renderRoute();

    const early = holdNextRows(GUESTS.slice(0, 1));
    type('an');
    await pauseTyping();
    type('ana');
    early.arrive();
    await pauseTyping();
    await settleRouter(router);
    expect(readFilters(router)).toContain('ana');

    await goBackInRouter(router);

    expect(readFilters(router)).toBeNull();
  });

  it('keeps the full list one step back when a second search is sent before the first lands', async () => {
    const router = await renderRoute();

    type('an');
    fireEvent.keyDown(box(), { key: 'Enter' });
    type('ana');
    fireEvent.keyDown(box(), { key: 'Enter' });
    await settleRouter(router);
    expect(readFilters(router)).toContain('ana');
    await goBackInRouter(router);

    expect(router.state.location.pathname).toBe('/guests');
    expect(readFilters(router)).toBeNull();
  });

  it('empties with its button, keeps the focus, and Back brings the search back', async () => {
    const router = await renderRoute();

    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    type('ana');
    await pauseTyping();
    await settleRouter(router);
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await settleRouter(router);

    expect(readFilters(router)).toBeNull();
    expect(box().value).toBe('');
    expect(document.activeElement).toBe(box());
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();

    await goBackInRouter(router);

    expect(box().value).toBe('ana');
  });

  it('says how many rows a search leaves, once they are in, and adds no line under the box', async () => {
    const router = await renderRoute();
    const announced = () =>
      box().closest('search')?.querySelector('output')?.textContent;

    expect(announced()).toBe('');
    const rows = holdNextRows(GUESTS.slice(1, 2));
    type('bruno');
    await pauseTyping();
    expect(announced()).toBe('');
    rows.arrive();
    await settleRouter(router);
    expect(box().hasAttribute('aria-describedby')).toBe(false);
    expect(box().closest('search')?.querySelectorAll('[id]')).toHaveLength(1);

    expect(screen.getByText('1 row').tagName).toBe('OUTPUT');
  });

  it('fills from the address and clears only its own filter with Escape', async () => {
    const router = await renderRoute({
      search: withFilters(
        JSON.stringify({ city: ['ct', 'vigo'], search: ['ct', 'ana'] }),
      ),
    });

    type('ana');
    await pauseTyping();
    await settleRouter(router);
    fireEvent.keyDown(box(), { key: 'Escape' });
    await settleRouter(router);

    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({
      city: contains('vigo'),
    });
    expect(box().value).toBe('');
  });

  it('loads the rows again after text that was typed and removed at once', async () => {
    const router = await renderRoute();

    type('zzz');
    fireEvent.keyDown(box(), { key: 'Enter' });
    fireEvent.keyDown(box(), { key: 'Escape' });
    await settleRouter(router);

    expect(readFilters(router)).toBeNull();
    expect(screen.getByText('3 rows').tagName).toBe('OUTPUT');
    expect(shownCities()).toHaveLength(3);
  });
});

describe('the quick search before the first rows', () => {
  it('waits for them, with its text and without a clear button', async () => {
    const rows = holdNextRows(GUESTS.slice(0, 1));

    const router = await renderRoute({
      search: withFilters('{"search":["ct","ana"]}'),
    });

    expect(box().value).toBe('ana');
    expect(box().disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();

    rows.arrive();
    await settleRouter(router);

    await waitFor(() => {
      expect(box().disabled).toBe(false);
    });
    expect(screen.getByRole('button', { name: 'Clear search' })).toBeDefined();
  });
});

describe('text typed while an earlier search still loads', () => {
  it('stays in the box when the rows of the earlier one arrive', async () => {
    const router = await renderRoute();

    const early = holdNextRows(GUESTS.slice(0, 1));
    type('an');
    await pauseTyping();
    type('ana ');
    early.arrive();
    await settleRouter(router);

    expect(box().value).toBe('ana ');
    await pauseTyping();
    await settleRouter(router);

    expect(box().value).toBe('ana ');
    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({
      search: contains('ana'),
    });
  });
});

describe('the quick search beside the table settings', () => {
  it('empties when its filter is removed there, also after an earlier search was cleared', async () => {
    const router = await renderRoute({
      search: withFilters('{"search":["ct","bruno"]}'),
    });

    expect(box().value).toBe('bruno');
    fireEvent.keyDown(box(), { key: 'Escape' });
    type('ana');
    await pauseTyping();
    await settleRouter(router);
    expect(box().value).toBe('ana');
    await openFilters();
    fireEvent.click(
      await screen.findByRole('button', { name: 'Remove Guest filter' }),
    );
    expect(savedMessage()).toBeNull();
    await accept(router);

    expect(savedMessage()).not.toBeNull();
    expect(box().value).toBe('');
    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({});
  });

  it('says what a filter it cannot show does', async () => {
    await renderRoute({ search: withFilters('{"search":["nct","ana"]}') });

    expect(box().value).toBe('');
    const summaryId = box().getAttribute('aria-describedby') ?? '';

    expect(document.getElementById(summaryId)?.textContent).toBe(
      'Does not contain ana',
    );
    expect(shownCities()).toStrictEqual(['Vigo']);
  });

  it('is not undone by a draft made before the search', async () => {
    const router = await renderRoute({
      search: withFilters('{"city":["ct","vigo"]}'),
    });

    await openFilters();
    fireEvent.click(
      await screen.findByRole('button', { name: 'Remove City filter' }),
    );
    type('ana');
    await pauseTyping();
    await settleRouter(router);

    expect(
      screen.queryByRole('button', { name: 'Remove City filter' }),
    ).toBeNull();
    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({
      city: contains('vigo'),
      search: contains('ana'),
    });

    await accept(router);

    expect(fetchPage.mock.calls.at(-1)?.[0].filters).toStrictEqual({
      search: contains('ana'),
    });
  });
});

describe('the quick search of a table given rows', () => {
  it('filters in memory, in a named search landmark', async () => {
    const { container } = renderRows([{ columnKey: 'city' }]);
    const landmark = container.querySelector<HTMLElement>(
      'search[aria-label="Quick filters"]',
    );

    if (landmark === null) throw new Error('no search landmark');

    const input = within(landmark).getByRole('searchbox', { name: 'City' });

    fireEvent.change(input, { target: { value: ' vigo ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await act(async () => {});

    expect(shownCities()).toStrictEqual(['Vigo', 'Vigo']);
    expect(input).toHaveProperty('value', ' vigo ');
  });

  it('draws no bar without the option', () => {
    const { container } = renderRows();

    expect(container.querySelector('search')).toBeNull();
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('draws no box for a column it cannot search', () => {
    const { container } = render(
      <Table<Guest, unknown>
        columns={COLUMNS.map((column) =>
          column.key === 'city' ? { ...column, isFilterable: false } : column,
        )}
        quickFilters={[{ columnKey: 'city' }, { columnKey: 'id' }]}
        response={GUESTS}
      />,
    );

    expect(container.querySelector('search')).toBeNull();
  });

  it('takes Escape only when there is text to remove, and leaves other keys alone', () => {
    const onKeyDown = vi.fn();

    renderRows([{ columnKey: 'city' }]);
    document.addEventListener('keydown', onKeyDown);

    const input = screen.getByRole('searchbox', { name: 'City' });

    expect(fireEvent.keyDown(input, { key: 'Escape' })).toBe(true);
    expect(fireEvent.keyDown(input, { key: 'a' })).toBe(true);
    expect(onKeyDown).toHaveBeenCalledTimes(2);

    fireEvent.change(input, { target: { value: 'vigo' } });
    expect(fireEvent.keyDown(input, { key: 'a' })).toBe(true);
    expect(fireEvent.keyDown(input, { key: 'Escape' })).toBe(false);
    expect(onKeyDown).toHaveBeenCalledTimes(3);
    expect(input).toHaveProperty('value', '');

    document.removeEventListener('keydown', onKeyDown);
  });

  it('keeps Enter from submitting a form around the table', () => {
    renderRows([{ columnKey: 'city' }]);

    expect(
      fireEvent.keyDown(screen.getByRole('searchbox', { name: 'City' }), {
        key: 'Enter',
      }),
    ).toBe(false);
  });
});

describe('a table whose search finds nothing', () => {
  it("names the search and offers the app's actions before its own", async () => {
    await renderRoute({ search: withFilters('{"search":["ct","zzz"]}') });

    expect(screen.getByText('This list shows this week only.')).not.toBeNull();
    expect(emptyActions('No results for “zzz”')).toStrictEqual([
      'Search all dates',
      'Add a guest',
      'Clear search',
    ]);
    expect(
      screen.getByRole('link', { name: 'Add a guest' }).getAttribute('href'),
    ).toBe('/start');
    expect(
      within(
        screen.getByRole('button', { name: 'Search all dates' }),
      ).getByTestId('dates-icon'),
    ).not.toBeNull();

    await press('Search all dates');

    expect(searchAllDates).toHaveBeenCalledTimes(1);
  });

  it('makes only the first action the main one', async () => {
    await renderRoute({ search: withFilters('{"search":["ct","zzz"]}') });

    const first = screen.getByRole('button', { name: 'Search all dates' });
    const second = screen.getByRole('link', { name: 'Add a guest' });

    expect(
      hasStylexStyle({ element: first, style: buttonStyles.variant.primary }),
    ).toBe(true);
    expect(
      hasStylexStyle({
        element: second,
        style: linkItemStyles.variant.outline,
      }),
    ).toBe(true);
  });

  it('names the next search when that finds nothing either', async () => {
    const router = await renderRoute({
      search: withFilters('{"search":["ct","zzz"]}'),
    });

    type('yyy');
    await pauseTyping();
    await settleRouter(router);

    expect(emptyActions('No results for “yyy”')).toContain('Clear search');
  });

  it.each([
    { expected: 'searchbox', focused: 'Search all dates' },
    { expected: 'button', focused: 'Table settings' },
  ])(
    'leaves the focus on a $expected when rows replace the message and $focused had it',
    async ({ expected, focused }) => {
      const router = await renderRoute({
        search: withFilters('{"search":["ct","zzz"]}'),
      });

      screen.getByRole('button', { name: focused }).focus();
      await act(async () => {
        await router.navigate('/guests');
      });
      await settleRouter(router);

      expect(shownCities()).toStrictEqual(['Lugo', 'Vigo', 'Vigo']);
      expect(document.activeElement).toBe(
        expected === 'searchbox'
          ? box()
          : screen.getByRole('button', { name: focused }),
      );
    },
  );

  it('clears only the search, in one history step and with no saved message, and puts the focus in the box', async () => {
    const router = await renderRoute({
      search: withFilters('{"city":["ct","vigo"],"search":["ct","zzz"]}'),
    });

    expect(emptyActions('No results for “zzz”').slice(-2)).toStrictEqual([
      'Clear search',
      'Clear other filters',
    ]);

    await press('Clear search');
    await settleRouter(router);

    expect(savedMessage()).toBeNull();
    expect(shownCities()).toStrictEqual(['Vigo', 'Vigo']);
    expect(readFilters(router)).toBe('{"city":["ct","vigo"]}');
    expect(box().value).toBe('');
    expect(document.activeElement).toBe(box());

    await goBackInRouter(router);

    expect(box().value).toBe('zzz');
  });

  it('clears the other filters with no saved message and keeps the search', async () => {
    const router = await renderRoute({
      search: withFilters('{"city":["ct","nowhere"],"search":["ct","ana"]}'),
    });

    const rows = holdNextRows(GUESTS.slice(0, 2));

    await press('Clear other filters');

    expect(document.activeElement).toBe(box());

    rows.arrive();
    await settleRouter(router);

    expect(savedMessage()).toBeNull();
    expect(shownCities()).toStrictEqual(['Lugo', 'Vigo']);
    expect(box().value).toBe('ana');
  });

  it.each([
    {
      actions: [{ ...ALL_DATES, clears: ['city'] }],
      expected: ['Search all dates', 'Clear search'],
      filters: '{"city":["ct","vigo"],"search":["ct","zzz"]}',
      name: 'one action names the only other filter',
    },
    {
      actions: [
        { ...ALL_DATES, clears: ['city'] },
        { ...ALL_DATES, clears: ['id'], id: 'keys', label: 'Any key' },
      ],
      expected: ['Search all dates', 'Any key', 'Clear search'],
      filters: '{"city":["ct","vigo"],"id":["gt",1],"search":["ct","zzz"]}',
      name: 'the actions together name every other filter',
    },
    {
      actions: [{ ...ALL_DATES, clears: ['city'] }],
      expected: ['Search all dates', 'Clear search', 'Clear other filters'],
      filters: '{"city":["ct","vigo"],"id":["gt",1],"search":["ct","zzz"]}',
      name: 'one more filter is on',
    },
    {
      actions: [ALL_DATES],
      expected: ['Search all dates', 'Clear search', 'Clear other filters'],
      filters: '{"city":["ct","vigo"],"search":["ct","zzz"]}',
      name: 'the action names no column',
    },
  ])('offers $expected when $name', async ({ actions, expected, filters }) => {
    await renderRoute({
      route: (
        <TableRouteView<Guest, { readonly data: readonly Guest[] }>
          emptySearch={{ actions }}
          layout='static'
          quickFilters={QUICK_FILTERS}
        />
      ),
      search: withFilters(filters),
    });

    expect(emptyActions('No results for “zzz”')).toStrictEqual(expected);
  });

  it('still clears a named filter when no search is on', async () => {
    await renderRoute({
      route: (
        <TableRouteView<Guest, { readonly data: readonly Guest[] }>
          emptySearch={{ actions: [{ ...ALL_DATES, clears: ['city'] }] }}
          layout='static'
          quickFilters={QUICK_FILTERS}
        />
      ),
      search: withFilters('{"city":["ct","nowhere"]}'),
    });

    expect(emptyActions('No rows match these filters')).toStrictEqual([
      'Clear filters',
    ]);
  });

  it('keeps the message in place until the next answer arrives', async () => {
    const router = await renderRoute({
      search: withFilters('{"search":["ct","zzz"]}'),
    });
    const rows = holdNextRows(GUESTS.slice(0, 1));

    await press('Clear search');

    expect(document.activeElement).toBe(box());
    expect(box().value).toBe('');
    expect(
      screen.getByRole('heading', { name: 'No results for “zzz”' }),
    ).not.toBeNull();

    await press('Clear search');
    rows.arrive();
    await settleRouter(router);

    expect(shownCities()).toStrictEqual(['Lugo']);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it('offers to clear the filters when only filters are on', async () => {
    await renderRoute({ search: withFilters('{"city":["ct","nowhere"]}') });

    expect(emptyActions('No rows match these filters')).toStrictEqual([
      'Clear filters',
    ]);
  });

  it('clears the filters with no saved message and moves the focus to a table that has no search box', async () => {
    const router = await renderRoute({
      route: (
        <TableRouteView<
          Guest,
          { readonly data: readonly Guest[] }
        > layout='static' />
      ),
      search: withFilters('{"city":["ct","nowhere"]}'),
    });
    const table = screen.getByRole('table', { name: 'Guests' });

    await press('Clear filters');
    await settleRouter(router);

    expect(savedMessage()).toBeNull();
    expect(shownCities()).toStrictEqual(['Lugo', 'Vigo', 'Vigo']);
    expect(document.activeElement).toBe(table);
  });

  it('clears the search of a table given its rows', async () => {
    renderRows([{ columnKey: 'city' }]);
    fireEvent.change(screen.getByRole('searchbox', { name: 'City' }), {
      target: { value: 'zzz' },
    });
    await pauseTyping();

    expect(emptyActions('No results for “zzz”')).toStrictEqual([
      'Clear search',
    ]);

    await press('Clear search');

    expect(shownCities()).toStrictEqual(['Lugo', 'Vigo', 'Vigo']);
  });
});
