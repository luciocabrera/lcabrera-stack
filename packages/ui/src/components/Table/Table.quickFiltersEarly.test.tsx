// @vitest-environment jsdom

import { act, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { AppProviders } from '#ui/components/AppProviders';
import { TableRouteView } from '#ui/components/TableRouteView/TableRouteView.component';
import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { createTableRouteLoader } from '#ui/routing/loaders/createTableRouteLoader.util';
import { hydrateRouteMarkup } from '#ui/utils/tests/hydrateRouteMarkup.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { persistCookieAsSameOrigin } from '#ui/utils/tests/persistCookieAsSameOrigin.util';
import { queryStaticRoute } from '#ui/utils/tests/queryStaticRoute.util';
import { readShownKeys } from '#ui/utils/tests/readShownKeys.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';
import { serializeFiltersToURL } from '#ui/utils/urlState';

import type { ColumnFiltersState, TableColumn } from './Table.types';

import { Table } from './Table.component';

type Book = {
  readonly day: string;
  readonly id: number;
  readonly isLent: boolean;
  readonly title: string;
};

type Shelf = {
  readonly data: Book[];
  readonly filters: ColumnFiltersState<Book>;
  readonly total: number;
};

const BOOKS: readonly Book[] = [
  { day: '2026-05-01', id: 1, isLent: true, title: 'Atlas' },
  { day: '2026-05-10', id: 2, isLent: false, title: 'Birds' },
  { day: '2026-06-01', id: 3, isLent: false, title: 'Cooking' },
];

const COLUMNS: TableColumn<Book>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'Key' },
  { dataType: 'string', key: 'title', label: 'Title' },
  { dataType: 'boolean', key: 'isLent', label: 'Lent' },
  { dataType: 'date', key: 'day', label: 'Day' },
];

const QUICK_FILTERS = [
  { columnKey: 'title' },
  { columnKey: 'isLent' },
  { columnKey: 'day' },
] as const;

const unmounts: (() => void)[] = [];

const enter = ({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string;
}) => {
  screen.getByLabelText<HTMLInputElement>(label).value = value;
};

const pickLent = () => {
  const select = screen.getByLabelText<HTMLSelectElement>('Lent');
  select.selectedIndex = 1;
};

const pause = async () => {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 320);
    });
  });
};

const serveRows = async (enterEarly: () => void) => {
  const tree = (
    <Table<Book, unknown>
      columns={COLUMNS}
      layout='static'
      quickFilters={QUICK_FILTERS}
      response={BOOKS}
    />
  );
  const container = renderServerMarkup(tree);
  enterEarly();

  const { onRecoverableError, unmount } = await hydrateServerMarkup({
    container,
    tree,
  });
  unmounts.push(unmount);
  await pause();

  expect(onRecoverableError).not.toHaveBeenCalled();
};

const serveRoute = async ({
  enterEarly,
  search = '',
}: {
  readonly enterEarly: () => void;
  readonly search?: string;
}) => {
  const fetchPage = vi.fn(
    async (request: {
      readonly filters: ColumnFiltersState<Book>;
    }): Promise<Shelf> => ({
      data: [...BOOKS],
      filters: request.filters,
      total: BOOKS.length,
    }),
  );
  const routes = [
    {
      element: (
        <AppProviders>
          <TableRouteView<Book, Shelf>
            layout='static'
            quickFilters={QUICK_FILTERS}
          />
        </AppProviders>
      ),
      id: 'books',
      loader: createTableRouteLoader<Book, Shelf>({
        appId: 'test-app',
        columns: COLUMNS,
        fetchPage,
        persistenceKey: 'books',
        tableName: 'books',
        title: { plural: 'Books', singular: 'Book' },
      }),
      path: '/books',
    },
    { action: persistCookieAsSameOrigin, path: PERSIST_COOKIE_ACTION },
  ];
  const served = await queryStaticRoute({
    routeId: 'books',
    routes,
    url: `http://localhost/books${search}`,
  });
  const loaderData = served.loaderData as {
    readonly dataPromise: Promise<unknown>;
  };

  renderServerMarkup(served.tree).remove();
  await loaderData.dataPromise;

  const container = renderServerMarkup(served.tree);
  enterEarly();

  const { onRecoverableError, unmount } = await hydrateRouteMarkup({
    container,
    initialEntry: `/books${search}`,
    loaderData,
    routeId: 'books',
    routes,
  });
  unmounts.push(unmount);
  await pause();

  expect(onRecoverableError).not.toHaveBeenCalled();

  return fetchPage;
};

beforeAll(() => {
  stubPopoverAndDialog();
  stubResizeObserver();
});

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
});

describe('quick filters used before the page hydrates', () => {
  it.each([
    {
      enterEarly: () => {
        enter({ label: 'Title', value: 'bird' });
      },
      keys: ['2'],
      kind: 'a search',
    },
    { enterEarly: pickLent, keys: ['1'], kind: 'a choice' },
    {
      enterEarly: () => {
        enter({ label: 'Day from', value: '2026-05-10' });
      },
      keys: ['2', '3'],
      kind: 'one date',
    },
    {
      enterEarly: () => {
        enter({ label: 'Day from', value: '2026-05-10' });
        enter({ label: 'Day to', value: '2026-05-20' });
      },
      keys: ['2'],
      kind: 'two dates',
    },
  ])('applies $kind', async ({ enterEarly, keys }) => {
    await serveRows(enterEarly);

    expect(readShownKeys()).toStrictEqual(keys);
  });

  it('keeps a year that is still half typed', async () => {
    await serveRows(() => {
      enter({ label: 'Day from', value: '0202-05-10' });
    });

    expect(screen.getByLabelText<HTMLInputElement>('Day from').value).toBe(
      '0202-05-10',
    );
    expect(readShownKeys()).toHaveLength(BOOKS.length);
  });

  it('keeps an early date in its box', async () => {
    await serveRows(() => {
      enter({ label: 'Day from', value: '2026-05-10' });
    });

    expect(screen.getByLabelText<HTMLInputElement>('Day from').value).toBe(
      '2026-05-10',
    );
  });

  it('applies nothing when nothing was entered', async () => {
    await serveRows(vi.fn());

    expect(readShownKeys()).toStrictEqual(['1', '2', '3']);
    expect(screen.queryByRole('status')?.textContent ?? '').toBe('');
  });

  it.each([
    {
      enterEarly: () => {
        enter({ label: 'Title', value: 'bird' });
      },
      filters: {
        title: { operator: 'contains', type: 'text', value: 'bird' },
      },
      kind: 'a search',
    },
    {
      enterEarly: pickLent,
      filters: { isLent: { type: 'boolean', value: true } },
      kind: 'a choice',
    },
  ])('loads a route again for $kind', async ({ enterEarly, filters }) => {
    const fetchPage = await serveRoute({ enterEarly });

    expect(fetchPage.mock.lastCall?.[0].filters).toStrictEqual(filters);
  });

  it('leaves the filters of the address alone', async () => {
    const filters: Partial<ColumnFiltersState<Book>> = {
      day: { operator: 'equals', type: 'date', value: '2026-05-10' },
      isLent: { type: 'boolean', value: false },
      title: { operator: 'contains', type: 'text', value: 'bird' },
    };
    const saved = serializeFiltersToURL(filters as ColumnFiltersState<Book>);
    const fetchPage = await serveRoute({
      enterEarly: vi.fn(),
      search: `?filters=${encodeURIComponent(saved ?? '')}`,
    });

    expect(fetchPage).toHaveBeenCalledOnce();
    expect(fetchPage.mock.lastCall?.[0].filters).toStrictEqual(filters);
    expect(screen.getByLabelText<HTMLInputElement>('Title').value).toBe('bird');
  });
});
