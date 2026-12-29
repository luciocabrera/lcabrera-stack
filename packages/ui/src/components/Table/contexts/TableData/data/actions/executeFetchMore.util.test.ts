import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { resolveFromCacheOrFetch } from '#ui/utils/prefetch/resolveFromCacheOrFetch.util';
import { createMockStore } from '#ui/utils/tests/createMockStore.util';

import type { DataState } from './fetchMoreData.types';

import { executeFetchMore } from './executeFetchMore.util';

vi.mock('#ui/utils/prefetch/resolveFromCacheOrFetch.util', () => ({
  resolveFromCacheOrFetch: vi.fn(),
}));

vi.mock('#ui/utils/prefetch/firePrefetch.util', () => ({
  firePrefetch: vi.fn(),
}));

const resolveFromCacheOrFetchMock = vi.mocked(resolveFromCacheOrFetch);

type MetaState = {
  readonly enablePrefetch: boolean;
  readonly error?: string;
  readonly loadMorePageSize: number;
};
type TestData = { readonly id: number };
type TestResponse = {
  readonly rows: readonly TestData[];
  readonly total: number;
};

const dataSelector = (r: TestResponse) => [...r.rows];
const dataTotalSelector = (r: TestResponse) => r.total;
const onLoadMore = vi.fn(() => Promise.resolve({ rows: [], total: 0 }));

const createStores = (dataOverrides?: Partial<DataState<TestData>>) => ({
  dataStore: createMockStore<DataState<TestData>>({
    data: [{ id: 1 }],
    error: undefined,
    hasMore: true,
    isLoading: false,
    isLoadingMore: false,
    totalLoadedRows: 1,
    totalRows: 5,
    ...dataOverrides,
  }),
  metaStore: createMockStore<MetaState>({
    enablePrefetch: false,
    loadMorePageSize: 50,
  }),
});

const makeFetchingRef = (): { current: false | readonly TestData[] } => ({
  current: false,
});

const makePrefetchRef = () => ({
  current: { data: undefined, promise: undefined, skip: -1 },
});

const runFetchMore = async ({
  dataStore,
  fetchingRef = { current: false },
  metaStore,
}: ReturnType<typeof createStores> & {
  readonly fetchingRef?: { current: false | readonly TestData[] };
}) => {
  await executeFetchMore({
    args: { dataSelector, dataTotalSelector, onLoadMore },
    dataStore: dataStore as never,
    errorFallback: 'Failed to load more data',
    fetchingRef,
    metaStore: metaStore as never,
    prefetchedForRef: { current: undefined },
    prefetchRef: makePrefetchRef(),
  });
};

describe('executeFetchMore', () => {
  beforeEach(() => {
    resolveFromCacheOrFetchMock.mockReset();
  });

  it('sets isLoadingMore before fetching and resolves to false after success', async () => {
    const stores = createStores();

    resolveFromCacheOrFetchMock.mockResolvedValue({
      rows: [{ id: 2 }],
      total: 5,
    });

    await runFetchMore(stores);

    expect(stores.dataStore.get()).toMatchObject({ isLoadingMore: false });
  });

  it('appends fetched rows and updates store state on success', async () => {
    const stores = createStores();

    resolveFromCacheOrFetchMock.mockResolvedValue({
      rows: [{ id: 2 }, { id: 3 }],
      total: 5,
    });

    await runFetchMore(stores);

    expect(stores.dataStore.get()).toMatchObject({
      data: [{ id: 1 }, { id: 2 }, { id: 3 }],
      error: undefined,
      hasMore: true,
      isLoadingMore: false,
      totalLoadedRows: 3,
      totalRows: 5,
    });
  });

  it('returns early when the next page of these rows is already loading', async () => {
    const { dataStore, metaStore } = createStores();
    const fetchingRef = { current: dataStore.get().data };
    const prefetchRef = makePrefetchRef();

    await executeFetchMore({
      args: { dataSelector, dataTotalSelector, onLoadMore },
      dataStore: dataStore as never,
      errorFallback: 'Failed to load more data',
      fetchingRef,
      metaStore: metaStore as never,
      prefetchedForRef: { current: undefined },
      prefetchRef,
    });

    expect(resolveFromCacheOrFetchMock).not.toHaveBeenCalled();
  });

  it('returns early when hasMore is false', async () => {
    const { dataStore, metaStore } = createStores({ hasMore: false });
    const fetchingRef = makeFetchingRef();
    const prefetchRef = makePrefetchRef();

    await executeFetchMore({
      args: { dataSelector, dataTotalSelector, onLoadMore },
      dataStore: dataStore as never,
      errorFallback: 'Failed to load more data',
      fetchingRef,
      metaStore: metaStore as never,
      prefetchedForRef: { current: undefined },
      prefetchRef,
    });

    expect(resolveFromCacheOrFetchMock).not.toHaveBeenCalled();
  });

  it('writes a db-failed error onto dataStore and clears isLoadingMore on fetch failure', async () => {
    const { dataStore, metaStore } = createStores();
    const fetchingRef = makeFetchingRef();
    const prefetchRef = makePrefetchRef();

    resolveFromCacheOrFetchMock.mockRejectedValue(new Error('server error'));

    await executeFetchMore({
      args: { dataSelector, dataTotalSelector, onLoadMore },
      dataStore: dataStore as never,
      errorFallback: 'Failed to load more data',
      fetchingRef,
      metaStore: metaStore as never,
      prefetchedForRef: { current: undefined },
      prefetchRef,
    });

    expect(dataStore.get()).toMatchObject({
      error: { kind: 'db-failed', message: 'server error' },
      isLoadingMore: false,
    });
  });

  it('clears fetchingRef after completion regardless of outcome', async () => {
    const { dataStore, metaStore } = createStores();
    const fetchingRef = makeFetchingRef();
    const prefetchRef = makePrefetchRef();

    resolveFromCacheOrFetchMock.mockRejectedValue(new Error('fail'));

    await executeFetchMore({
      args: { dataSelector, dataTotalSelector, onLoadMore },
      dataStore: dataStore as never,
      errorFallback: 'Failed to load more data',
      fetchingRef,
      metaStore: metaStore as never,
      prefetchedForRef: { current: undefined },
      prefetchRef,
    });

    expect(fetchingRef.current).toBe(false);
  });

  it('drops a page that arrives after the rows it follows were replaced', async () => {
    const stores = createStores();
    const { promise, resolve } = Promise.withResolvers<TestResponse>();

    resolveFromCacheOrFetchMock.mockReturnValue(promise);

    const latePage = runFetchMore(stores);

    stores.dataStore.set({ data: [{ id: 9 }], totalRows: 1 });
    resolve({ rows: [{ id: 2 }], total: 5 });
    await latePage;

    expect(stores.dataStore.get()).toMatchObject({
      data: [{ id: 9 }],
      totalRows: 1,
    });
  });

  it('drops a page that arrives while the rows of a new query are loading', async () => {
    const stores = createStores();
    const { promise, resolve } = Promise.withResolvers<TestResponse>();

    resolveFromCacheOrFetchMock.mockReturnValue(promise);

    const latePage = runFetchMore(stores);

    stores.dataStore.set({ isLoading: true });
    resolve({ rows: [{ id: 2 }], total: 5 });
    await latePage;

    expect(stores.dataStore.get()).toMatchObject({
      data: [{ id: 1 }],
      isLoading: true,
    });
  });

  it('does not report a failed page of rows that were replaced', async () => {
    const stores = createStores();
    const { promise, reject } = Promise.withResolvers<TestResponse>();

    resolveFromCacheOrFetchMock.mockReturnValue(promise);

    const latePage = runFetchMore(stores);

    stores.dataStore.set({ data: [{ id: 9 }] });
    reject(new Error('server error'));
    await latePage;

    expect(stores.dataStore.get().error).toBeUndefined();
  });

  it('loads the next page of new rows while a page of the old ones is still loading', async () => {
    const stores = createStores();
    const fetchingRef = makeFetchingRef();
    const late = Promise.withResolvers<TestResponse>();

    resolveFromCacheOrFetchMock
      .mockReturnValueOnce(late.promise)
      .mockResolvedValueOnce({ rows: [{ id: 10 }], total: 2 });

    const latePage = runFetchMore({ ...stores, fetchingRef });

    stores.dataStore.set({ data: [{ id: 9 }] });
    await runFetchMore({ ...stores, fetchingRef });
    late.resolve({ rows: [{ id: 2 }], total: 5 });
    await latePage;

    expect(stores.dataStore.get().data).toStrictEqual([{ id: 9 }, { id: 10 }]);
  });

  it('keeps the lock of the new rows when a page of the old ones ends', async () => {
    const stores = createStores();
    const fetchingRef = makeFetchingRef();
    const late = Promise.withResolvers<TestResponse>();
    const next = Promise.withResolvers<TestResponse>();

    resolveFromCacheOrFetchMock
      .mockReturnValueOnce(late.promise)
      .mockReturnValueOnce(next.promise);

    const latePage = runFetchMore({ ...stores, fetchingRef });

    stores.dataStore.set({ data: [{ id: 9 }] });

    const nextPage = runFetchMore({ ...stores, fetchingRef });

    late.resolve({ rows: [], total: 5 });
    await latePage;

    expect(fetchingRef.current).toStrictEqual([{ id: 9 }]);

    next.resolve({ rows: [{ id: 10 }], total: 2 });
    await nextPage;

    expect(fetchingRef.current).toBe(false);
  });

  it('prevents a second concurrent fetch from running', async () => {
    const { dataStore, metaStore } = createStores();
    const fetchingRef = makeFetchingRef();
    const prefetchRef = makePrefetchRef();

    const { promise, resolve } = Promise.withResolvers<TestResponse>();

    resolveFromCacheOrFetchMock.mockReturnValue(promise);

    const firstFetch = executeFetchMore({
      args: { dataSelector, dataTotalSelector, onLoadMore },
      dataStore: dataStore as never,
      errorFallback: 'Failed to load more data',
      fetchingRef,
      metaStore: metaStore as never,
      prefetchedForRef: { current: undefined },
      prefetchRef,
    });

    const secondFetch = executeFetchMore({
      args: { dataSelector, dataTotalSelector, onLoadMore },
      dataStore: dataStore as never,
      errorFallback: 'Failed to load more data',
      fetchingRef,
      metaStore: metaStore as never,
      prefetchedForRef: { current: undefined },
      prefetchRef,
    });

    resolve({ rows: [{ id: 2 }], total: 5 });
    await firstFetch;
    await secondFetch;

    expect(resolveFromCacheOrFetchMock).toHaveBeenCalledTimes(1);
  });
});
