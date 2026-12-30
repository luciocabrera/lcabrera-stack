// @vitest-environment jsdom

import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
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

import { AppProviders } from '#ui/components/AppProviders';
import { TableRouteView } from '#ui/components/TableRouteView/TableRouteView.component';
import { shouldRevalidatePersistCookieAction } from '#ui/routing/actions/shouldRevalidatePersistCookieAction.util';
import { createTableRouteLoader } from '#ui/routing/loaders/createTableRouteLoader.util';
import { goBackInRouter } from '#ui/utils/tests/goBackInRouter.util';
import { renderPersistedRoutes } from '#ui/utils/tests/renderPersistedRoutes.util';
import { settleRouter } from '#ui/utils/tests/settleRouter.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';
import { serializeFiltersToURL } from '#ui/utils/urlState';

import type { ColumnFiltersState, TableColumn } from './Table.types';

import { Table } from './Table.component';

type Task = {
  readonly day: string;
  readonly id: number;
  readonly isDone: boolean;
  readonly status: string;
};

const TASKS: readonly Task[] = [
  { day: '2026-05-01', id: 1, isDone: true, status: 'o' },
  { day: '2026-05-10', id: 2, isDone: false, status: 'o' },
  { day: '2026-06-01', id: 3, isDone: false, status: 'c' },
];

const COLUMNS: TableColumn<Task>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'date', key: 'day', label: 'Day' },
  { dataType: 'boolean', key: 'isDone', label: 'Done' },
  {
    filterOptionsDescriptor: {
      kind: 'static',
      labels: { c: 'Closed', o: 'Open' },
      values: ['o', 'c'],
    },
    key: 'status',
    label: 'Status',
  },
];

const QUICK_FILTERS = [
  { columnKey: 'status' },
  { columnKey: 'day' },
  { columnKey: 'isDone' },
] as const;

const renderRows = () =>
  render(
    <Table<Task, unknown>
      columns={COLUMNS}
      layout='static'
      quickFilters={QUICK_FILTERS}
      response={TASKS}
    />,
  );

const shownKeys = () =>
  screen
    .queryAllByRole('cell')
    .filter((cell) => cell.dataset.columnKey === 'id')
    .map((cell) => cell.textContent);

const list = (name: string) =>
  screen.getByRole<HTMLSelectElement>('combobox', { name });

const pick = ({
  name,
  option,
}: {
  readonly name: string;
  readonly option: string;
}) => {
  const select = list(name);
  const { value } =
    [...select.options].find(({ text }) => text === option) ?? {};

  fireEvent.change(select, { target: { value } });
};

const chosen = (name: string) => list(name).selectedOptions[0]?.text;

const day = (part: 'from' | 'to') =>
  screen.getByLabelText<HTMLInputElement>(`Day ${part}`);

const setDay = ({
  part,
  value,
}: {
  readonly part: 'from' | 'to';
  readonly value: string;
}) => {
  fireEvent.input(day(part), { target: { value } });
};

const pause = async () => {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 320);
    });
  });
};

const renderRowsFromMay10 = () => {
  renderRows();
  setDay({ part: 'from', value: '2026-05-10' });
  fireEvent.blur(day('from'));
};

const setBadInput = (isBad: boolean) => {
  Object.defineProperty(day('from'), 'validity', {
    configurable: true,
    value: { badInput: isBad },
  });
};

beforeAll(() => {
  stubPopoverAndDialog();
  stubResizeObserver();
});

afterEach(cleanup);

describe('the lists of the quick filters', () => {
  it('filters on one option at once, and "All" brings every row back', () => {
    renderRows();
    expect(chosen('Status')).toBe('All');

    pick({ name: 'Status', option: 'Closed' });
    expect(shownKeys()).toStrictEqual(['3']);
    expect(chosen('Status')).toBe('Closed');

    pick({ name: 'Status', option: 'All' });
    expect(shownKeys()).toStrictEqual(['1', '2', '3']);
  });

  it('filters a yes/no column and says how many rows are left', () => {
    renderRows();
    expect(screen.queryByText('2 rows')).toBeNull();

    pick({ name: 'Done', option: 'False' });

    expect(shownKeys()).toStrictEqual(['2', '3']);
    expect(screen.getByText('2 rows').tagName).toBe('OUTPUT');

    pick({ name: 'Status', option: 'Open' });
    expect(screen.getAllByText('1 row')).toHaveLength(1);
  });
});

describe('the dates of the quick filters', () => {
  it('filters from a day, up to a day and between two', async () => {
    renderRows();

    setDay({ part: 'from', value: '2026-05-10' });
    expect(shownKeys()).toHaveLength(3);
    await pause();
    expect(shownKeys()).toStrictEqual(['2', '3']);

    setDay({ part: 'to', value: '2026-05-31' });
    await pause();
    expect(shownKeys()).toStrictEqual(['2']);
    expect(day('from').hasAttribute('aria-describedby')).toBe(false);
    expect(screen.queryByText(/2026.* to /)).toBeNull();

    setDay({ part: 'from', value: '' });
    await pause();
    expect(shownKeys()).toStrictEqual(['1', '2']);

    setDay({ part: 'to', value: '' });
    await pause();
    expect(shownKeys()).toStrictEqual(['1', '2', '3']);
  });

  it('filters on both days when a script fills them in one go', async () => {
    renderRows();

    act(() => {
      day('from').focus();
      setDay({ part: 'from', value: '2026-05-10' });
    });
    act(() => {
      day('to').focus();
      day('to').value = '2026-05-31';
      day('to').dispatchEvent(new Event('input', { bubbles: true }));
    });
    await pause();

    expect(shownKeys()).toStrictEqual(['2']);
  });

  it.each([
    { isBad: false, kind: 'a half-typed year', value: '0202-05-10' },
    { isBad: true, kind: 'a day with a part missing', value: '' },
  ])(
    'keeps the filter for $kind and puts the day back on leaving',
    async ({ isBad, value }) => {
      renderRowsFromMay10();
      expect(shownKeys()).toStrictEqual(['2', '3']);

      setBadInput(isBad);
      setDay({ part: 'from', value });
      await pause();
      fireEvent.keyDown(day('from'), { key: 'Enter' });
      expect(shownKeys()).toStrictEqual(['2', '3']);
      expect(day('from').value).toBe(value);

      setBadInput(false);
      fireEvent.blur(day('from'));
      expect(shownKeys()).toStrictEqual(['2', '3']);
      expect(day('from').value).toBe('2026-05-10');
    },
  );

  it.each(['Backspace', 'Delete'])(
    'removes the filter once %s takes the last part of a day',
    async (key) => {
      renderRowsFromMay10();
      setBadInput(true);
      setDay({ part: 'from', value: '' });
      fireEvent.keyUp(day('from'), { key });
      await pause();
      expect(shownKeys()).toStrictEqual(['2', '3']);

      setBadInput(false);
      fireEvent.keyUp(day('from'), { key });
      await pause();
      expect(shownKeys()).toStrictEqual(['1', '2', '3']);

      fireEvent.blur(day('from'));
      expect(day('from').value).toBe('');
    },
  );

  it.each([
    { key: 'Tab', value: '' },
    { key: 'Backspace', value: '0202-05-10' },
  ])(
    'puts the day back after $key leaves "$value" in the box',
    async ({ key, value }) => {
      renderRowsFromMay10();
      setBadInput(value === '');
      setDay({ part: 'from', value });
      setBadInput(false);
      fireEvent.keyUp(day('from'), { key });
      await pause();
      fireEvent.blur(day('from'));

      expect(day('from').value).toBe('2026-05-10');
    },
  );

  it('does not filter on a day that is being changed before the pause ends', async () => {
    renderRows();
    setDay({ part: 'from', value: '2026-06-01' });
    setDay({ part: 'from', value: '0002-06-01' });
    await pause();

    expect(shownKeys()).toHaveLength(3);
  });

  it('takes Enter at once without submitting, and leaves other keys alone', () => {
    renderRows();
    setDay({ part: 'from', value: '2026-06-01' });

    const tab = createEvent.keyDown(day('from'), { key: 'Tab' });
    fireEvent(day('from'), tab);
    expect(tab.defaultPrevented).toBe(false);
    expect(shownKeys()).toHaveLength(3);

    const enter = createEvent.keyDown(day('from'), { key: 'Enter' });
    fireEvent(day('from'), enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(shownKeys()).toStrictEqual(['3']);
  });
});

describe('the quick filters of a route-loaded table', () => {
  const opened: { router?: Awaited<ReturnType<typeof renderPersistedRoutes>> } =
    {};
  const fetchPage = vi.fn(
    async ({ filters }: { readonly filters: ColumnFiltersState<Task> }) => ({
      data: [...TASKS],
      filters,
      total: TASKS.length,
    }),
  );

  const lastFilters = () => fetchPage.mock.calls.at(-1)?.[0].filters;

  const renderRoute = async (filters?: Partial<ColumnFiltersState<Task>>) => {
    const search =
      filters === undefined
        ? ''
        : `?filters=${encodeURIComponent(serializeFiltersToURL(filters as ColumnFiltersState<Task>) ?? '')}`;

    globalThis.history.pushState(null, '', `/tasks${search}`);

    const router = await renderPersistedRoutes([
      {
        element: (
          <AppProviders>
            <TableRouteView<Task, Awaited<ReturnType<typeof fetchPage>>>
              layout='static'
              quickFilters={QUICK_FILTERS}
            />
          </AppProviders>
        ),
        loader: createTableRouteLoader<
          Task,
          Awaited<ReturnType<typeof fetchPage>>
        >({
          appId: 'test-app',
          columns: COLUMNS,
          fetchPage,
          persistenceKey: 'tasks',
          tableName: 'tasks',
          title: { plural: 'Tasks', singular: 'Task' },
        }),
        path: '/tasks',
        shouldRevalidate: shouldRevalidatePersistCookieAction,
      },
    ]);

    opened.router = router;

    return router;
  };

  beforeEach(() => {
    fetchPage.mockClear();
  });

  afterEach(() => {
    opened.router?.dispose();
    opened.router = undefined;
  });

  it('adds one step per choice, shows no message, and Back undoes the last', async () => {
    const router = await renderRoute();

    pick({ name: 'Status', option: 'Open' });
    await settleRouter(router);
    pick({ name: 'Status', option: 'Closed' });
    await settleRouter(router);
    expect(lastFilters()).toStrictEqual({
      status: { operator: 'equals', type: 'select', values: ['c'] },
    });
    expect(screen.queryByText('Table updated')).toBeNull();

    await goBackInRouter(router);
    expect(chosen('Status')).toBe('Open');

    await goBackInRouter(router);
    expect(chosen('Status')).toBe('All');
  });

  it('adds one step per date, so Back takes them off one by one', async () => {
    const router = await renderRoute();

    setDay({ part: 'from', value: '2026-05-01' });
    fireEvent.blur(day('from'));
    await settleRouter(router);
    setDay({ part: 'to', value: '2026-05-31' });
    fireEvent.blur(day('to'));
    await settleRouter(router);
    expect(lastFilters()).toStrictEqual({
      day: {
        operator: 'between',
        type: 'date',
        value: '2026-05-01',
        value2: '2026-05-31',
      },
    });

    await goBackInRouter(router);
    expect(day('from').value).toBe('2026-05-01');
    expect(day('to').value).toBe('');
  });

  it('writes out filters it cannot hold, and a choice replaces one', async () => {
    const router = await renderRoute({
      day: { operator: 'after', type: 'date', value: '2026-05-01' },
      status: { type: 'multiSelect', values: ['o', 'c'] },
    });

    expect(chosen('Status')).toBe('Open +1');
    const statusHint = list('Status').getAttribute('aria-describedby') ?? '';
    expect(
      document.querySelector(`#${CSS.escape(statusHint)}`)?.textContent,
    ).toBe('Open, Closed');

    const dayHint = day('from').getAttribute('aria-describedby') ?? '';
    expect(
      document.querySelector(`#${CSS.escape(dayHint)}`)?.textContent,
    ).toMatch(/^After /);
    expect(day('to').getAttribute('aria-describedby')).toBe(dayHint);

    pick({ name: 'Status', option: 'Closed' });
    await settleRouter(router);
    expect(chosen('Status')).toBe('Closed');
    expect(list('Status').hasAttribute('aria-describedby')).toBe(false);
    expect(list('Status').options).toHaveLength(3);
  });
});
