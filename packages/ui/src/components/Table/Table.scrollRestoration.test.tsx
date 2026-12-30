// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import {
  createMemoryRouter,
  Link,
  MemoryRouter,
  Route,
  RouterProvider,
  Routes,
  useLoaderData,
  useNavigate,
} from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { Pagination } from '#ui/types/ui.types';

import { createIntersectionObserverFake } from '#ui/utils/tests/createIntersectionObserverFake.util';
import { settleRouter } from '#ui/utils/tests/settleRouter.util';
import { stubTableBoxLayout } from '#ui/utils/tests/stubTableBoxLayout.util';

import type { TableColumn } from './Table.types';

import { useTableDataContextValue } from './contexts/TableData/data/useTableDataContextValue.hook';
import { Table } from './Table.component';
import { TableLayout } from './TableLayout';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';

type GoArgs = {
  readonly router: Router;
  readonly to: number | string;
};

type Layout = 'static' | 'virtual';

type LeaveAtArgs = {
  readonly list: ReactNode;
  readonly top: number;
};

type LeaveThirdPageAtArgs = {
  readonly layout: Layout;
  readonly top: number;
};

type Page = { readonly data: readonly Row[]; readonly total: number };

type ReadPageArgs = Pick<Pagination<Row>, 'limit' | 'skip'> & {
  readonly total?: number;
};

type Router = ReturnType<typeof createMemoryRouter>;

type Row = { readonly id: number; readonly name: string };

type ScrollBoxToArgs = {
  readonly index?: number;
  readonly top: number;
};

const TOTAL = 50;
const PAGE_SIZE = 20;
const LAYOUTS: readonly Layout[] = ['static', 'virtual'];

const readPage = ({ limit, skip, total = TOTAL }: ReadPageArgs): Page => ({
  data: Array.from({ length: Math.min(limit, total - skip) }, (_, offset) => ({
    id: skip + offset + 1,
    name: `Entry ${String(skip + offset + 1)}`,
  })),
  total,
});

const readFirstPage = () => readPage({ limit: PAGE_SIZE, skip: 0 });

const COLUMNS: readonly TableColumn<Row>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Id' },
  { key: 'name', label: 'Name' },
];

const FILL = { layout: 'static', shouldFillHeight: true } as const;

const observer = createIntersectionObserverFake();

const FilterButton = () => {
  const { dataStore } = useTableDataContextValue<Row>();
  const navigate = useNavigate();

  return (
    <button
      onClick={() => {
        dataStore.set({ isLoading: true });
        void navigate('?status=open');
      }}
      type='button'
    >
      Filter
    </button>
  );
};

const LOAD_STEPS = {
  Finish: { isLoading: false },
  More: { isLoading: false, isLoadingMore: true },
  Start: { isLoading: true },
} as const;

const LoadButtons = () => {
  const { dataStore } = useTableDataContextValue<Row>();

  return Object.entries(LOAD_STEPS).map(([name, state]) => (
    <button
      key={name}
      onClick={() => {
        dataStore.set(state);
      }}
      type='button'
    >
      {name}
    </button>
  ));
};

const PagedTable = ({
  actions,
  hasMore = true,
  layout,
  shouldFillHeight = true,
}: {
  readonly actions?: ReactNode;
  readonly hasMore?: boolean;
  readonly layout: Layout;
  readonly shouldFillHeight?: boolean;
}) => {
  const { dataPromise } = useLoaderData<{
    readonly dataPromise: Promise<Page>;
  }>();
  const [columnsState] = useState(() =>
    createEmptyColumnsState({ columns: COLUMNS }),
  );

  return (
    <TableLayout<Row, Page>
      {...(layout === 'static' && { layout, shouldFillHeight })}
      actions={actions}
      columnsState={columnsState}
      dataPromise={dataPromise}
      dataSelector={({ data }) => data}
      dataTotalSelector={({ total }) => total}
      features={{ toolbar: true }}
      metaState={{ loadMorePageSize: PAGE_SIZE }}
      onLoadMore={
        hasMore ? (page) => Promise.resolve(readPage(page)) : undefined
      }
    />
  );
};

const RowsTable = ({
  isLoading = false,
  layout = 'static',
}: {
  readonly isLoading?: boolean;
  readonly layout?: Layout;
}) => (
  <Table
    {...(layout === 'static' && FILL)}
    columns={COLUMNS}
    isLoading={isLoading}
    response={readPage({ limit: TOTAL, skip: 0 }).data}
  />
);

const LoadingTable = () => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <button
        onClick={() => {
          setIsLoading((previous) => !previous);
        }}
        type='button'
      >
        Toggle
      </button>
      <RowsTable isLoading={isLoading} layout='virtual' />
    </>
  );
};

const KeyedTable = () => {
  const [query, setQuery] = useState('all');

  return (
    <>
      <button
        onClick={() => {
          setQuery('open');
        }}
        type='button'
      >
        Open ones
      </button>
      <RowsTable key={query} />
    </>
  );
};

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => {
        void navigate(-1);
      }}
      type='button'
    >
      Back
    </button>
  );
};

const loadFirstPage = vi.fn<() => Promise<Page>>();

const createListRouter = (list: ReactNode) =>
  createMemoryRouter([
    {
      element: (
        <>
          <Link to='/entry'>Open</Link>
          {list}
        </>
      ),
      loader: () => ({ dataPromise: loadFirstPage() }),
      path: '/',
    },
    { element: <p>Entry</p>, path: '/entry' },
  ]);

const openList = async (list: ReactNode) => {
  const router = createListRouter(list);

  render(<RouterProvider router={router} />);
  await settleRouter(router);

  return router;
};

const go = async ({ router, to }: GoArgs) => {
  await act(async () => {
    await (typeof to === 'number' ? router.navigate(to) : router.navigate(to));
  });
  await settleRouter(router);
};

const boxes = () => screen.getAllByTestId('table-scroll-container');

const box = (index = 0) => {
  const found = boxes()[index];

  if (!found) throw new Error(`no table box at ${String(index)}`);

  return found;
};

const scrollBoxTo = async ({ index, top }: ScrollBoxToArgs) => {
  await act(async () => {
    box(index).scrollTop = top;
    fireEvent.scroll(box(index));
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
};

const loadNextPage = async () => {
  await act(async () => {
    observer.trigger(true);
  });
  await act(async () => {
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
};

const press = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

const leaveAt = async ({ list, top }: LeaveAtArgs) => {
  const router = await openList(list);

  await scrollBoxTo({ top: top });
  await go({ router, to: '/entry' });

  return router;
};

const leaveThirdPageAt = async ({ layout, top }: LeaveThirdPageAtArgs) => {
  const router = await openList(<PagedTable layout={layout} />);

  await loadNextPage();
  await loadNextPage();
  await scrollBoxTo({ top: top });

  expect(box().scrollTop).toBe(top);

  await go({ router, to: '/entry' });

  return router;
};

beforeEach(() => {
  loadFirstPage.mockImplementation(() => Promise.resolve(readFirstPage()));
  observer.install();
  stubTableBoxLayout();
});

afterEach(() => {
  cleanup();
  loadFirstPage.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe.each(LAYOUTS)(
  'The position of a %s table in its own box',
  (layout) => {
    it('comes back on back and forward, for a row of the first page', async () => {
      const router = await leaveAt({
        list: <PagedTable layout={layout} />,
        top: 150,
      });

      await go({ router, to: -1 });
      expect(box().scrollTop).toBe(150);

      await scrollBoxTo({ top: 90 });
      await go({ router, to: '/entry' });
      await go({ router, to: '/' });
      expect(box().scrollTop).toBe(0);

      await go({ router, to: -2 });
      expect(box().scrollTop).toBe(90);

      await go({ router, to: 2 });
      await scrollBoxTo({ top: 60 });
      await go({ router, to: -1 });
      await go({ router, to: 1 });
      expect(box().scrollTop).toBe(60);
    });

    it('comes back for a row of a later page, as its pages load', async () => {
      const router = await leaveThirdPageAt({ layout, top: 1300 });

      await go({ router, to: -1 });
      expect(box().scrollTop).toBeLessThan(700);

      await loadNextPage();
      await loadNextPage();

      expect(box().scrollTop).toBe(1300);
      expect(screen.getByText('Entry 45')).toBeDefined();
    });

    it('comes back under the placeholders and stays when the rows replace them', async () => {
      const router = await leaveAt({
        list: <PagedTable layout={layout} />,
        top: 150,
      });
      const pending = Promise.withResolvers<Page>();

      loadFirstPage.mockReturnValue(pending.promise);
      await go({ router, to: -1 });
      expect(screen.queryByText('Entry 5')).toBeNull();
      expect(box().scrollTop).toBe(150);

      await act(async () => {
        pending.resolve(readFirstPage());
      });

      expect(await screen.findByText('Entry 5')).toBeDefined();
      expect(box().scrollTop).toBe(150);
    });

    it('is the top after a changed filter, and that of each entry on back and forward', async () => {
      const router = await openList(
        <PagedTable actions={<FilterButton />} layout={layout} />,
      );

      await scrollBoxTo({ top: 150 });
      press('Filter');
      await waitFor(() => {
        expect(router.state.location.search).toBe('?status=open');
      });
      await settleRouter(router);
      expect(box().scrollTop).toBe(0);

      await scrollBoxTo({ top: 60 });
      await go({ router, to: -1 });
      expect(box().scrollTop).toBe(150);

      await go({ router, to: 1 });
      expect(box().scrollTop).toBe(60);
    });

    it('comes back when the reader goes back while a changed filter loads', async () => {
      const router = await openList(
        <PagedTable
          actions={
            <>
              <FilterButton />
              <LoadButtons />
            </>
          }
          layout={layout}
        />,
      );

      await scrollBoxTo({ top: 150 });
      await go({ router, to: '?status=closed' });
      await scrollBoxTo({ top: 60 });
      loadFirstPage.mockReturnValueOnce(Promise.withResolvers<Page>().promise);
      press('Filter');
      await go({ router, to: -1 });

      expect(router.state.location.search).toBe('');
      expect(box().scrollTop).toBe(150);

      press('Start');
      press('Finish');

      expect(box().scrollTop).toBe(0);
    });

    it('is the top for good after a new load of a restored table', async () => {
      const router = await leaveAt({
        list: <PagedTable actions={<LoadButtons />} layout={layout} />,
        top: 150,
      });

      await go({ router, to: -1 });
      press('Start');
      press('Finish');
      await loadNextPage();
      expect(box().scrollTop).toBe(0);

      await go({ router, to: '/entry' });
      await go({ router, to: -1 });
      expect(box().scrollTop).toBe(0);
    });

    it('stays when a next page takes over from a load', async () => {
      await openList(<PagedTable actions={<LoadButtons />} layout={layout} />);

      await scrollBoxTo({ top: 150 });
      press('Start');
      press('More');

      expect(box().scrollTop).toBe(150);
    });

    it('comes back for an entry the reader did not scroll', async () => {
      const router = await openList(<PagedTable layout={layout} />);

      await scrollBoxTo({ top: 150 });
      await go({ router, to: '?status=open' });
      expect(box().scrollTop).toBe(150);

      await go({ router, to: '/entry' });
      await go({ router, to: -1 });
      expect(box().scrollTop).toBe(150);
    });

    it('is not followed any more on another entry', async () => {
      const router = await openList(<PagedTable layout={layout} />);

      await loadNextPage();
      await loadNextPage();
      await scrollBoxTo({ top: 1300 });
      await go({ router, to: '?status=open' });
      await scrollBoxTo({ top: 0 });
      await go({ router, to: -1 });
      expect(box().scrollTop).toBeGreaterThan(0);

      await go({ router, to: 1 });
      await loadNextPage();
      expect(box().scrollTop).toBe(0);
    });

    it('is where the reader scrolls while the pages load', async () => {
      const router = await leaveThirdPageAt({ layout, top: 1300 });

      await go({ router, to: -1 });
      fireEvent.wheel(box());
      await scrollBoxTo({ top: 100 });
      await loadNextPage();
      await loadNextPage();

      expect(box().scrollTop).toBe(100);
    });

    it('is where the reader scrolls while the placeholders show', async () => {
      const router = await leaveAt({
        list: <PagedTable layout={layout} />,
        top: 150,
      });
      const pending = Promise.withResolvers<Page>();

      loadFirstPage.mockReturnValue(pending.promise);
      await go({ router, to: -1 });
      fireEvent.wheel(box());
      await scrollBoxTo({ top: 230 });
      await act(async () => {
        pending.resolve(readFirstPage());
      });

      expect(await screen.findByText('Entry 5')).toBeDefined();
      expect(box().scrollTop).toBe(230);
    });

    it('is not lost when a changed filter shrinks the rows as it loads', async () => {
      const router = await openList(
        <PagedTable actions={<FilterButton />} layout={layout} />,
      );
      const pending = Promise.withResolvers<Page>();

      await scrollBoxTo({ top: 150 });
      loadFirstPage.mockReturnValueOnce(pending.promise);
      press('Filter');
      await scrollBoxTo({ top: 20 });
      await act(async () => {
        pending.resolve(readFirstPage());
      });
      await settleRouter(router);
      expect(box().scrollTop).toBe(0);

      await go({ router, to: -1 });
      expect(box().scrollTop).toBe(150);
    });

    it('is its own with two equal tables on the page', async () => {
      const router = await openList(
        <>
          <PagedTable layout={layout} />
          <PagedTable layout={layout} />
        </>,
      );

      await scrollBoxTo({ index: 1, top: 150 });
      await go({ router, to: '/entry' });
      await go({ router, to: -1 });
      expect(boxes().map(({ scrollTop }) => scrollTop)).toEqual([0, 150]);

      await scrollBoxTo({ index: 0, top: 40 });
      await go({ router, to: '/entry' });
      await go({ router, to: -1 });
      expect(boxes().map(({ scrollTop }) => scrollTop)).toEqual([40, 150]);
    });
  },
);

describe('The position of a table in its own box', () => {
  it('stays after a changed filter in a static table without pages, and comes back', async () => {
    const router = await openList(
      <PagedTable actions={<FilterButton />} hasMore={false} layout='static' />,
    );

    await scrollBoxTo({ top: 150 });
    press('Filter');
    await waitFor(() => {
      expect(router.state.location.search).toBe('?status=open');
    });
    await settleRouter(router);
    expect(box().scrollTop).toBe(150);

    await go({ router, to: '/entry' });
    await go({ router, to: -1 });
    expect(box().scrollTop).toBe(150);
  });

  it('is left alone in a static table as tall as its rows', async () => {
    const router = await openList(
      <PagedTable
        actions={<LoadButtons />}
        layout='static'
        shouldFillHeight={false}
      />,
    );

    await scrollBoxTo({ top: 150 });
    press('Start');
    press('Finish');
    expect(box().scrollTop).toBe(150);

    await go({ router, to: '/entry' });
    await go({ router, to: -1 });
    expect(box().scrollTop).toBe(0);
  });

  it('has its rows drawn without waiting for a frame in the virtual layout', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(200);
    loadFirstPage.mockImplementation(() =>
      Promise.resolve(readPage({ limit: 200, skip: 0, total: 200 })),
    );
    const router = await openList(<PagedTable layout='virtual' />);

    await scrollBoxTo({ top: 4700 });
    await go({ router, to: '?status=open' });
    await scrollBoxTo({ top: 0 });
    expect(screen.queryByText('Entry 150')).toBeNull();

    vi.stubGlobal('requestAnimationFrame', () => 1);
    await go({ router, to: -1 });

    expect(screen.getByText('Entry 150')).toBeDefined();
  });

  it('comes back when the rows of the first load arrive, and not after a later load', async () => {
    const router = await openList(<LoadingTable />);

    press('Toggle');
    await scrollBoxTo({ top: 300 });
    await go({ router, to: '/entry' });
    await go({ router, to: -1 });
    press('Toggle');
    expect(box().scrollTop).toBe(300);

    fireEvent.pointerDown(box());
    press('Toggle');
    press('Toggle');
    expect(box().scrollTop).toBe(0);
  });

  it('starts at the top when the page draws the table anew', async () => {
    const router = await leaveAt({ list: <KeyedTable />, top: 300 });

    await go({ router, to: -1 });
    expect(box().scrollTop).toBe(300);

    fireEvent.pointerDown(box());
    press('Open ones');

    expect(box().scrollTop).toBe(0);
  });

  it('comes back under a declarative router', async () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route
            element={
              <>
                <Link to='/entry'>Open</Link>
                <RowsTable />
              </>
            }
            path='/'
          />
          <Route element={<BackButton />} path='/entry' />
        </Routes>
      </MemoryRouter>,
    );

    await scrollBoxTo({ top: 300 });
    fireEvent.click(screen.getByRole('link', { name: 'Open' }));
    press('Back');

    expect(box().scrollTop).toBe(300);
  });

  it('starts at the top without a router', async () => {
    const { unmount } = render(<RowsTable />);

    await scrollBoxTo({ top: 300 });
    unmount();
    render(<RowsTable />);

    expect(box().scrollTop).toBe(0);
  });

  it('is not shared between two routers', async () => {
    await leaveAt({ list: <RowsTable />, top: 300 });
    cleanup();

    await openList(<RowsTable />);

    expect(box().scrollTop).toBe(0);
  });
});
