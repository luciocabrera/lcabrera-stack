// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { AppProviders } from '#ui/components/AppProviders';
import { TableRouteView } from '#ui/components/TableRouteView/TableRouteView.component';
import { shouldRevalidatePersistCookieAction } from '#ui/routing/actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from '#ui/routing/loaders/createTableRouteLoader.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { renderPersistedRoutes } from '#ui/utils/tests/renderPersistedRoutes.util';
import { settleRouter } from '#ui/utils/tests/settleRouter.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';
import {
  serializeFiltersToURL,
  serializeSortingToURL,
} from '#ui/utils/urlState';

import type {
  ColumnFiltersState,
  SortingState,
  TableColumn,
  TableLockedFilters,
  TableProps,
} from './Table.types';

import { Table } from './Table.component';
import { styles } from './TableActiveFilters/TableActiveFilters.stylex';

type Boat = {
  readonly day: string;
  readonly id: number;
  readonly name: string;
  readonly seats: number;
};

type Fleet = {
  readonly data: Boat[];
  readonly filters: ColumnFiltersState<Boat>;
  readonly total: number;
};

const BOATS: readonly Boat[] = [
  { day: '2026-05-01', id: 1, name: 'Ada', seats: 4 },
  { day: '2026-05-10', id: 2, name: 'Bea', seats: 8 },
  { day: '2026-06-01', id: 3, name: 'Cleo', seats: 6 },
];

const COLUMNS: TableColumn<Boat>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'number', key: 'seats', label: 'Seats' },
  { dataType: 'date', key: 'day', label: 'Day' },
];

const SEARCH = [{ columnKey: 'name' }] as const;

const line = () => screen.queryByTestId('table-active-filters');

const chipTexts = () =>
  [...(line()?.querySelectorAll('[data-chip]') ?? [])].map(
    ({ textContent }) => textContent,
  );

const hasRoom = () =>
  hasStylexStyle({
    element: screen.getByRole('button', { name: 'Clear filters' })
      .parentElement as HTMLElement,
    style: styles.roomForChips,
  });

const setLineWidth = (width: number) => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(90);
};

const hiddenChips = () =>
  [...(line()?.querySelectorAll('[data-chip]') ?? [])].map((chip) =>
    chip.hasAttribute('inert'),
  );

const press = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
};

const renderRows = (props: Partial<TableProps<Boat, readonly Boat[]>> = {}) =>
  render(
    <Table<Boat, readonly Boat[]>
      {...({
        columns: COLUMNS,
        features: { columnMenu: true },
        layout: 'static',
        quickFilters: SEARCH,
        response: BOATS,
        ...props,
      } as TableProps<Boat, readonly Boat[]>)}
    />,
  );

const firstBoat = () => screen.getAllByRole('row')[1]?.textContent;

const ariaSort = (label: string) =>
  screen
    .getByRole('button', { name: `${label} column actions` })
    .closest('th')
    ?.getAttribute('aria-sort');

const sortAscending = (label: string) => {
  fireEvent.click(
    screen.getByRole('button', { name: `${label} column actions` }),
  );
  fireEvent.click(screen.getByText('Ascending'));
};

const sortParam = () =>
  new URLSearchParams(globalThis.location.search).get('sorting');

const focused = () => globalThis.document.activeElement;

beforeAll(() => {
  stubPopoverAndDialog();
  stubResizeObserver();
});

afterEach(cleanup);

describe('the line above the rows of a table given its rows', () => {
  it('counts the shown rows against all of them', () => {
    renderRows();
    expect(screen.getByText('3 of 3 rows')).not.toBeNull();

    const box = screen.getByRole('searchbox', { name: 'Name' });
    fireEvent.change(box, { target: { value: 'cleo' } });
    fireEvent.keyDown(box, { key: 'Enter' });

    expect(
      within(line() as HTMLElement).getByText('1 of 3 rows'),
    ).not.toBeNull();
    expect(chipTexts()).toStrictEqual([]);
  });

  it('is not there without quick filters, until the app asks for it', () => {
    renderRows({ quickFilters: undefined });
    expect(line()).toBeNull();
    cleanup();

    renderRows({
      activeFilterChips: 'none',
      features: {},
      quickFilters: undefined,
    });
    expect(screen.getByText('3 of 3 rows')).not.toBeNull();
  });

  it('names a filter of the bar only when told to name all', async () => {
    renderRows({ activeFilterChips: 'all' });
    const box = screen.getByRole('searchbox', { name: 'Name' });
    fireEvent.change(box, { target: { value: 'cleo' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(chipTexts()).toStrictEqual(['Name: Contains cleo']);

    await press('Remove Name: Contains cleo');
    expect(chipTexts()).toStrictEqual([]);
    expect(focused()).toBe(box);
  });

  it('names a sort of the reader and brings the first order back', async () => {
    renderRows({
      initialSorting: [{ columnKey: 'seats', direction: 'desc' }],
    });
    expect(chipTexts()).toStrictEqual([]);
    expect(firstBoat()).toContain('Bea');

    sortAscending('Day');
    expect(chipTexts()).toStrictEqual(['Sorted by Day']);

    await press('Sorted by Day. Back to the starting order: Seats');
    expect(chipTexts()).toStrictEqual([]);
    expect(ariaSort('Seats')).toBe('descending');
    expect(ariaSort('Day')).not.toBe('ascending');
    expect(firstBoat()).toContain('Bea');
    expect(focused()).toBe(screen.getByRole('searchbox', { name: 'Name' }));

    sortAscending('Name');
    expect(chipTexts()).toStrictEqual(['Sorted by Name']);
    expect(ariaSort('Seats')).not.toBe('descending');
  });

  it('leaves no trace of a removed sort, so the same one works again', async () => {
    renderRows();
    const unsorted = ariaSort('Name');

    sortAscending('Name');
    expect(ariaSort('Name')).toBe('ascending');
    await press('Clear sorting: Sorted by Name');
    expect(ariaSort('Name')).toBe(unsorted);

    sortAscending('Name');
    expect(ariaSort('Name')).toBe('ascending');
    expect(chipTexts()).toStrictEqual(['Sorted by Name']);
  });

  it('clears the sort of the cards beside their list of columns', async () => {
    renderRows({ compactLayout: 'cards' });
    const list = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'Sort by',
    });
    const clear = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Clear sorting',
    });
    expect(clear.disabled).toBe(true);
    fireEvent.change(list, { target: { value: 'seats' } });
    expect(list.value).toBe('seats');
    expect(clear.disabled).toBe(false);

    await press('Clear sorting');
    expect(list.value).toBe('');
    expect(clear.disabled).toBe(true);
    expect(focused()).toBe(list);

    fireEvent.change(list, { target: { value: 'seats' } });
    expect(list.value).toBe('seats');
  });

  it('goes back to the first order from the cards', async () => {
    renderRows({
      compactLayout: 'cards',
      initialSorting: [
        { columnKey: 'seats', direction: 'desc' },
        { columnKey: 'name', direction: 'asc' },
      ],
    });
    const list = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'Sort by',
    });
    const name = 'Back to the starting order: Seats +1';
    const back = screen.getByRole<HTMLButtonElement>('button', { name });
    expect(back.disabled).toBe(true);

    fireEvent.change(list, { target: { value: '' } });
    expect(chipTexts()).toStrictEqual(['Sorted by Name']);
    expect(back.disabled).toBe(false);

    fireEvent.change(list, { target: { value: '' } });
    expect(chipTexts()).toStrictEqual(['Not sorted']);
    expect(back.disabled).toBe(false);

    await press(name);
    expect(list.value).toBe('seats');
    expect(back.disabled).toBe(true);
  });

  it('follows the width of the cards only with a list to sort them by', () => {
    renderRows({ compactLayout: 'cards' });
    expect(line()?.parentElement?.parentElement?.className).not.toBe('');
    cleanup();

    renderRows({ compactLayout: 'cards', features: {} });
    expect(line()?.parentElement?.parentElement?.className).toBe('');
  });

  it('says when the first date is after the last one', () => {
    renderRows({ quickFilters: [{ columnKey: 'day' }] });
    const from = screen.getByLabelText('Day from');
    const to = screen.getByLabelText('Day to');
    fireEvent.input(from, { target: { value: '2026-06-01' } });
    fireEvent.blur(from);
    fireEvent.input(to, { target: { value: '2026-05-01' } });
    fireEvent.blur(to);

    expect(
      screen.getByText('The first day is later than the last one.', {
        selector: 'p',
      }),
    ).not.toBeNull();
    expect(from.getAttribute('aria-invalid')).toBe('true');
    expect(
      document.getElementById(to.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toBe('The first day is later than the last one.');
  });
});

describe('the line above the rows of a route', () => {
  const fetchPage = vi.fn(
    async (request: {
      readonly effectiveSorting: SortingState<Boat>;
      readonly filters: ColumnFiltersState<Boat>;
    }): Promise<Fleet> => ({
      data: [...BOATS],
      filters: request.filters,
      total: BOATS.length,
    }),
  );

  const lastRequest = () => fetchPage.mock.lastCall?.[0];

  const renderRoute = async ({
    activeFilterChips,
    filters = {},
    hasDefaultSort = false,
    hasSettings = true,
    hasToolbar = false,
    lockedFilters,
    sorting,
  }: {
    readonly activeFilterChips?: 'all' | 'none';
    readonly filters?: Partial<ColumnFiltersState<Boat>>;
    readonly hasDefaultSort?: boolean;
    readonly hasSettings?: boolean;
    readonly hasToolbar?: boolean;
    readonly lockedFilters?: TableLockedFilters;
    readonly sorting?: SortingState<Boat>;
  }) => {
    const search = new URLSearchParams({
      filters: serializeFiltersToURL(filters as ColumnFiltersState<Boat>) ?? '',
      ...(sorting !== undefined && {
        sorting: serializeSortingToURL({ sorting }) ?? '',
      }),
    });
    globalThis.history.pushState(null, '', `/boats?${search}`);

    const router = await renderPersistedRoutes([
      {
        element: (
          <AppProviders>
            <TableRouteView<Boat, Fleet>
              activeFilterChips={activeFilterChips}
              features={{
                columnMenu: true,
                settings: hasSettings,
                toolbar: hasToolbar,
              }}
              layout='static'
              quickFilters={SEARCH}
            />
          </AppProviders>
        ),
        loader: createTableRouteLoader<Boat, Fleet>({
          appId: 'test-app',
          columns: COLUMNS,
          ...(hasDefaultSort && {
            defaultSorting: [{ columnKey: 'day', direction: 'desc' }] as const,
          }),
          fetchPage,
          persistenceKey: 'boats',
          resolveLockedFilters: () => lockedFilters,
          tableName: 'boats',
          title: { plural: 'Boats', singular: 'Boat' },
        }),
        path: '/boats',
        shouldRevalidate: shouldRevalidatePersistCookieAction,
      },
    ]);

    return {
      pressAndLoad: async (name: string) => {
        await press(name);
        await settleRouter(router);
      },
      settle: () => settleRouter(router),
    };
  };

  const FILTERS: Partial<ColumnFiltersState<Boat>> = {
    day: { operator: 'onOrAfter', type: 'date', value: '2026-05-01' },
    name: { operator: 'contains', type: 'text', value: 'a' },
    seats: { operator: 'greaterThan', type: 'number', value: 2 },
  };

  it('names what the bar does not show, and removes one at a time', async () => {
    const { pressAndLoad } = await renderRoute({ filters: FILTERS });
    const [seats = '', day = ''] = chipTexts();

    expect(chipTexts()).toHaveLength(2);
    expect(seats).toMatch(/^Seats: /);
    expect(day).toMatch(/^Day: /);
    expect(within(line() as HTMLElement).getByText('3 rows')).not.toBeNull();

    await pressAndLoad(`Remove ${seats}`);
    expect(lastRequest()?.filters).toStrictEqual({
      day: FILTERS.day,
      name: FILTERS.name,
    });
    expect(focused()?.getAttribute('aria-label')).toBe(`Remove ${day}`);
  });

  it('clears every filter, also those of the bar, and keeps the sort', async () => {
    const { pressAndLoad } = await renderRoute({
      filters: FILTERS,
      sorting: [{ columnKey: 'seats', direction: 'asc' }],
    });

    await pressAndLoad('Clear filters');

    expect(lastRequest()?.filters).toStrictEqual({});
    expect(chipTexts()).toStrictEqual(['Sorted by Seats']);
    expect(focused()).toBe(screen.getByRole('searchbox', { name: 'Name' }));
  });

  it('names a locked filter without a way to remove it', async () => {
    const { pressAndLoad } = await renderRoute({
      filters: { seats: FILTERS.seats },
      lockedFilters: {
        entries: [{ columnKey: 'harbour', label: 'Harbour', value: 'North' }],
      },
    });
    expect(chipTexts()).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Harbour/ })).toBeNull();

    await pressAndLoad('Clear filters');

    expect(chipTexts()).toStrictEqual(['Harbour: North']);
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });

  it('brings the default sort of the route back', async () => {
    const { pressAndLoad } = await renderRoute({
      hasDefaultSort: true,
      sorting: [
        { columnKey: 'seats', direction: 'asc' },
        { columnKey: 'name', direction: 'desc' },
      ],
    });
    expect(chipTexts()).toStrictEqual(['Sorted by Seats +1']);

    await pressAndLoad('Sorted by Seats +1. Back to the starting order: Day');

    expect(sortParam()).toBeNull();
    expect(lastRequest()?.effectiveSorting[0]).toMatchObject({
      columnKey: 'day',
      direction: 'desc',
    });
    expect(chipTexts()).toStrictEqual([]);
    expect(ariaSort('Day')).toBe('descending');
    expect(ariaSort('Seats')).not.toBe('ascending');

    sortAscending('Seats');
    expect(chipTexts()).toStrictEqual(['Sorted by Seats']);
  });

  it('goes back from a cleared sort, and from Reset Sorting once accepted', async () => {
    const { pressAndLoad, settle } = await renderRoute({
      hasDefaultSort: true,
      hasToolbar: true,
      sorting: [{ columnKey: 'seats', direction: 'asc' }],
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Seats column actions' }),
    );
    fireEvent.click(screen.getByText('Clear Sorting'));
    await vi.waitFor(() => {
      expect(sortParam()).toBe('{}');
    });
    expect(chipTexts()).toStrictEqual(['Not sorted']);

    await pressAndLoad('Not sorted. Back to the starting order: Day');
    expect(sortParam()).toBeNull();
    expect(ariaSort('Day')).toBe('descending');

    sortAscending('Seats');
    await settle();
    await pressAndLoad('Table settings');
    fireEvent.click(screen.getByRole('tab', { name: 'Sorting' }));
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Reset Sorting' })[0] as Element,
    );
    expect(chipTexts()).toStrictEqual(['Sorted by Seats']);
    await pressAndLoad('Accept');

    expect(sortParam()).toBeNull();
    expect(chipTexts()).toStrictEqual([]);
    expect(ariaSort('Day')).toBe('descending');
    sortAscending('Seats');
    expect(chipTexts()).toStrictEqual(['Sorted by Seats']);
  });

  it('goes back with Reset All Settings, and leaves the sort alone with Cancel', async () => {
    const { pressAndLoad } = await renderRoute({
      hasDefaultSort: true,
      hasToolbar: true,
      sorting: [{ columnKey: 'seats', direction: 'asc' }],
    });
    const resetAll = async () => {
      await pressAndLoad('Table settings');
      fireEvent.click(screen.getByRole('tab', { name: 'General' }));
      fireEvent.click(
        screen.getByRole('button', { name: 'Reset All Settings' }),
      );
    };

    await resetAll();
    await pressAndLoad('Cancel');
    await pressAndLoad('Table settings');
    await pressAndLoad('Accept');
    expect(sortParam()).toBe('{"seats":"asc"}');

    await resetAll();
    await pressAndLoad('Accept');
    expect(sortParam()).toBeNull();
    expect(chipTexts()).toStrictEqual([]);
  });

  it('moves to the next filter when one beside a sort is removed', async () => {
    const { pressAndLoad } = await renderRoute({
      filters: FILTERS,
      sorting: [{ columnKey: 'seats', direction: 'asc' }],
    });
    const [sort, seats = '', day] = chipTexts();
    expect(sort).toBe('Sorted by Seats');

    await pressAndLoad(`Remove ${seats}`);
    expect(focused()?.getAttribute('aria-label')).toBe(`Remove ${day}`);

    await pressAndLoad('Clear sorting: Sorted by Seats');
    expect(focused()?.getAttribute('aria-label')).toBe(`Remove ${day}`);
  });

  it.each([
    { kind: 'no sort', sorting: [] },
    {
      kind: 'a sort',
      sorting: [{ columnKey: 'seats', direction: 'asc' }] as const,
    },
  ])(
    'moves to the filter that takes the place of the removed one, with $kind',
    async ({ sorting }) => {
      const { pressAndLoad } = await renderRoute({
        activeFilterChips: 'all',
        filters: FILTERS,
        sorting: [...sorting],
      });
      const [first = '', second] = chipTexts().slice(sorting.length);
      expect(chipTexts()).toHaveLength(3 + sorting.length);

      await pressAndLoad(`Remove ${first}`);
      expect(focused()?.getAttribute('aria-label')).toBe(`Remove ${second}`);
    },
  );

  it('names neither filters nor the sort when told to name none', async () => {
    await renderRoute({
      activeFilterChips: 'none',
      filters: FILTERS,
      sorting: [{ columnKey: 'seats', direction: 'asc' }],
    });

    expect(chipTexts()).toStrictEqual([]);
    expect(
      screen.getByRole('button', { name: 'Clear filters' }),
    ).not.toBeNull();
  });

  it('gives the place of its clear button to the chips on a narrow line only beside the settings', async () => {
    await renderRoute({ filters: FILTERS });
    expect(hasRoom()).toBe(true);
    cleanup();

    await renderRoute({ filters: { name: FILTERS.name } });
    expect(hasRoom()).toBe(false);
    cleanup();

    await renderRoute({ filters: FILTERS, hasSettings: false });
    expect(hasRoom()).toBe(false);
  });

  describe('that is too short for its chips', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('opens the filters of the settings from the count of the rest', async () => {
      setLineWidth(200);
      const { pressAndLoad } = await renderRoute({ filters: FILTERS });
      expect(hiddenChips()).toStrictEqual([true, true]);
      expect(
        screen.getByRole('button', { name: '2 more filters' }).textContent,
      ).toBe('+2');

      await pressAndLoad('2 more filters');

      expect(
        screen
          .getByRole('tab', { name: 'Filters' })
          .getAttribute('aria-selected'),
      ).toBe('true');
    });

    it('opens them also when the settings of a column were open', async () => {
      setLineWidth(200);
      const { pressAndLoad } = await renderRoute({ filters: FILTERS });
      fireEvent.click(
        screen.getByRole('button', { name: 'Seats column actions' }),
      );
      fireEvent.click(screen.getByText('Manage Column'));
      expect(screen.queryByRole('tab', { name: 'Filters' })).toBeNull();

      await pressAndLoad('2 more filters');

      expect(
        screen
          .getByRole('tab', { name: 'Filters' })
          .getAttribute('aria-selected'),
      ).toBe('true');
    });

    it('names every filter it has no room for', async () => {
      setLineWidth(200);
      await renderRoute({ filters: FILTERS, hasSettings: false });

      expect(
        within(line() as HTMLElement)
          .getByText('+2')
          .getAttribute('title'),
      ).toBe(chipTexts().join(', '));
    });

    it('keeps the first chip, and names the rest without the settings', async () => {
      setLineWidth(360);
      await renderRoute({ filters: FILTERS, hasSettings: false });
      const [, day = ''] = chipTexts();

      expect(hiddenChips()).toStrictEqual([false, true]);
      expect(
        within(line() as HTMLElement)
          .getByText('+1')
          .getAttribute('title'),
      ).toBe(day);
    });

    it('shows a chip again once the clear button leaves room for it', async () => {
      setLineWidth(200);
      const { pressAndLoad } = await renderRoute({
        filters: { name: FILTERS.name },
        lockedFilters: {
          entries: [{ columnKey: 'harbour', label: 'Harbour', value: 'North' }],
        },
      });
      expect(hiddenChips()).toStrictEqual([true]);

      await pressAndLoad('Clear filters');
      expect(hiddenChips()).toStrictEqual([false]);
    });

    it('counts nothing when every chip fits', async () => {
      await renderRoute({ filters: FILTERS, hasSettings: false });

      expect(hiddenChips()).toStrictEqual([false, false]);
      expect(screen.queryByText(/^\+/)).toBeNull();
    });
  });
});
