// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { Pagination } from '#ui/types/ui.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext/TranslationsContext.constants';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { TableColumn } from './Table.types';

import { useTableDataContextValue } from './contexts/TableData/data/useTableDataContextValue.hook';
import { TableLayout } from './TableLayout';
import { styles as layoutStyles } from './TableLayout/TableLayout.stylex';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';

type LoadPage = (pagination: Pagination<Row>) => Promise<Page>;

type Page = { readonly data: readonly Row[]; readonly total: number };

type Row = { readonly id: number; readonly name: string };

type Watch = {
  readonly callback: (entries: readonly { isIntersecting: boolean }[]) => void;
  readonly options: IntersectionObserverInit | undefined;
};

const TOTAL = 5;

const readPage = ({
  limit,
  skip,
}: Pick<Pagination<Row>, 'limit' | 'skip'>): Page => ({
  data: Array.from({ length: Math.min(limit, TOTAL - skip) }, (_, offset) => ({
    id: skip + offset + 1,
    name: `Entry ${String(skip + offset + 1)}`,
  })),
  total: TOTAL,
});

const LoadingSwitch = () => {
  const { dataStore } = useTableDataContextValue<Row>();

  return [true, false].map((isLoading) => (
    <button
      key={String(isLoading)}
      onClick={() => {
        dataStore.set({ isLoading });
      }}
      type='button'
    >
      {isLoading ? 'Start' : 'Finish'}
    </button>
  ));
};

const ID_COLUMN: TableColumn<Row> = {
  isPrimaryKey: true,
  key: 'id',
  label: 'Id',
};

const COLUMNS: readonly TableColumn<Row>[] = [
  ID_COLUMN,
  { key: 'name', label: 'Name' },
];

const watched = new Set<Watch>();

class FakeIntersectionObserver {
  readonly #watch: Watch;

  constructor(
    ...[callback, options]: readonly [
      Watch['callback'],
      IntersectionObserverInit?,
    ]
  ) {
    this.#watch = { callback, options };
  }

  disconnect() {
    watched.delete(this.#watch);
  }

  observe() {
    watched.add(this.#watch);
  }
}

const watchedRoots = () => [...watched].map(({ options }) => options?.root);

const reachEnd = () =>
  act(async () => {
    for (const { callback } of watched) callback([{ isIntersecting: true }]);
  });

const renderList = async ({
  onLoadMore,
  probe,
  shouldFillHeight,
}: {
  readonly onLoadMore?: LoadPage;
  readonly probe?: React.ReactNode;
  readonly shouldFillHeight?: boolean;
}) => {
  const columnsState = createEmptyColumnsState({ columns: COLUMNS });
  const dataPromise = Promise.resolve(readPage({ limit: 2, skip: 0 }));
  const router = createMemoryRouter([
    {
      element: (
        <TableLayout<Row, Page>
          actions={probe}
          columnsState={columnsState}
          compactLayout='cards'
          dataPromise={dataPromise}
          dataSelector={({ data }) => data}
          dataTotalSelector={({ total }) => total}
          features={{ toolbar: probe !== undefined }}
          layout='static'
          metaState={{ loadMorePageSize: 2 }}
          onLoadMore={onLoadMore}
          shouldFillHeight={shouldFillHeight}
        />
      ),
      path: '/',
    },
  ]);

  await act(async () => {
    render(<RouterProvider router={router} />);
    await dataPromise;
  });
};

const rowCount = () =>
  screen.getByTestId('table-body').querySelectorAll('tr').length;

const scrollArea = () => screen.getByTestId('table-scroll-container');

const { select, table } = DEFAULT_TRANSLATIONS;

beforeEach(() => {
  watched.clear();
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Static table over a paged source', () => {
  it.each([{ shouldFillHeight: false }, { shouldFillHeight: true }])(
    'loads each page once and stops after the last, with shouldFillHeight $shouldFillHeight',
    async ({ shouldFillHeight }) => {
      const onLoadMore = vi.fn<LoadPage>(async (page) => readPage(page));

      await renderList({ onLoadMore, shouldFillHeight });
      expect(rowCount()).toBe(2);

      await reachEnd();
      expect(rowCount()).toBe(4);

      await reachEnd();
      expect(rowCount()).toBe(TOTAL);
      expect(watched.size).toBe(0);
      expect(onLoadMore.mock.calls.map(([{ skip }]) => skip)).toStrictEqual([
        2, 4,
      ]);
    },
  );

  it('watches its own scroll area when it fills its parent', async () => {
    await renderList({
      onLoadMore: async (page) => readPage(page),
      shouldFillHeight: true,
    });

    expect(watchedRoots()).toStrictEqual([scrollArea()]);
    expect(scrollArea().contains(screen.getByTestId('table-page-end'))).toBe(
      true,
    );
  });

  it('watches the page when it is as tall as its rows', async () => {
    await renderList({ onLoadMore: async (page) => readPage(page) });

    expect(watchedRoots()).toStrictEqual([undefined]);
    expect(scrollArea().contains(screen.getByTestId('table-page-end'))).toBe(
      false,
    );
  });

  it('says that the next page is loading and keeps the rows it has', async () => {
    const pending = Promise.withResolvers<Page>();

    await renderList({ onLoadMore: () => pending.promise });
    await reachEnd();

    expect(screen.getByRole('status').textContent).toBe(select.loadingMore);
    expect(rowCount()).toBe(2);
    expect(screen.getByText('Entry 1')).toBeDefined();

    await act(async () => {
      pending.resolve(readPage({ limit: 2, skip: 2 }));
      await pending.promise;
    });

    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('stops after a failed page until the reader asks again', async () => {
    const onLoadMore = vi
      .fn<LoadPage>(async (page) => readPage(page))
      .mockRejectedValueOnce(new Error('offline'));

    await renderList({ onLoadMore });
    await reachEnd();

    expect(screen.getByRole('status').textContent).toBe(table.loadMoreFailed);
    expect(watched.size).toBe(0);
    expect(onLoadMore).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: table.retry }));

    await waitFor(() => {
      expect(rowCount()).toBe(4);
    });
    expect(screen.queryByRole('button', { name: table.retry })).toBeNull();
    expect(watched.size).toBe(1);
  });

  it('keeps the failure on screen while the reader waits for the second try', async () => {
    const pending = Promise.withResolvers<Page>();
    const onLoadMore = vi
      .fn<LoadPage>(() => pending.promise)
      .mockRejectedValueOnce(new Error('offline'));

    await renderList({ onLoadMore });
    await reachEnd();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: table.retry }));
    });

    expect(onLoadMore).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('status').textContent).toBe(table.loadMoreFailed);
  });

  it('drops the failure when a new query starts to load', async () => {
    await renderList({
      onLoadMore: async () => {
        throw new Error('offline');
      },
      probe: <LoadingSwitch />,
    });
    await reachEnd();
    expect(screen.getByRole('status').textContent).toBe(table.loadMoreFailed);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(screen.getByRole('status').textContent).toBe('');
    expect(screen.queryByRole('button', { name: table.retry })).toBeNull();
  });

  it('asks for no page while a new query loads, and then starts at the top', async () => {
    const scrollTo = vi.fn();

    await renderList({
      onLoadMore: async (page) => readPage(page),
      probe: <LoadingSwitch />,
      shouldFillHeight: true,
    });
    scrollArea().scrollTo = scrollTo;

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(watched.size).toBe(0);
    expect(scrollTo).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(watched.size).toBe(1);
    expect(scrollTo).toHaveBeenCalledWith({
      behavior: 'auto',
      left: 0,
      top: 0,
    });
  });

  it.each([
    { isAsTallAsRows: true, shouldFillHeight: false },
    { isAsTallAsRows: false, shouldFillHeight: true },
  ])(
    'is as tall as its rows: $isAsTallAsRows, with shouldFillHeight $shouldFillHeight',
    async ({ isAsTallAsRows, shouldFillHeight }) => {
      await renderList({ shouldFillHeight });

      const layout = scrollArea().parentElement?.parentElement;

      if (!layout) throw new Error('the table has no layout around it');

      expect(
        hasStylexStyle({ element: layout, style: layoutStyles.contentHeight }),
      ).toBe(isAsTallAsRows);
    },
  );

  it('leaves the height of a virtual table to the parent', async () => {
    const dataPromise = Promise.resolve(readPage({ limit: 2, skip: 0 }));
    const { container } = render(
      <TableLayout<Row, Page>
        columnsState={createEmptyColumnsState({ columns: COLUMNS })}
        dataPromise={dataPromise}
        dataSelector={({ data }) => data}
        dataTotalSelector={({ total }) => total}
        metaState={{}}
      />,
      {
        wrapper: ({ children }) => (
          <RouterProvider
            router={createMemoryRouter([{ element: children, path: '/' }])}
          />
        ),
      },
    );

    await act(async () => {
      await dataPromise;
    });

    const layout = container.firstElementChild;

    if (!layout) throw new Error('the table has no layout around it');

    expect(
      hasStylexStyle({ element: layout, style: layoutStyles.container }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: layout, style: layoutStyles.contentHeight }),
    ).toBe(false);
  });

  it('gives the full number of rows until all of them are in', async () => {
    await renderList({ onLoadMore: async (page) => readPage(page) });
    expect(screen.getByRole('table').getAttribute('aria-rowcount')).toBe(
      String(TOTAL + 1),
    );

    await reachEnd();
    await reachEnd();
    expect(screen.getByRole('table').hasAttribute('aria-rowcount')).toBe(false);
  });

  it('adds nothing to a table that has no next page to ask for', async () => {
    await renderList({});

    expect(screen.queryByTestId('table-page-end')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(watched.size).toBe(0);
  });
});
