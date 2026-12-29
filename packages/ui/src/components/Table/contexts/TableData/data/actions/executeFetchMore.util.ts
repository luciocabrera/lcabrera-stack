import { clearPrefetchCache } from '#ui/utils/prefetch/clearPrefetchCache.util';

import type { ExecuteFetchMoreArgs } from './fetchMoreData.types';

import { commitFetchMoreError } from './commitFetchMoreError.util';
import { commitFetchMoreSuccess } from './commitFetchMoreSuccess.util';
import { fetchMoreResponse } from './fetchMoreResponse.util';
import { getFetchMoreRuntime } from './getFetchMoreRuntime.util';

export const executeFetchMore = async <TData, TResponse>({
  args,
  dataStore,
  errorFallback,
  fetchingRef,
  metaStore,
  prefetchedForRef,
  prefetchRef,
}: ExecuteFetchMoreArgs<TData, TResponse>) => {
  const { dataSelector, dataTotalSelector } = args;
  const dataState = dataStore.get();
  const metaState = metaStore.get();
  const { currentData, enablePrefetch, pageSize, requiredOnLoadMore } =
    getFetchMoreRuntime({
      args,
      dataState,
      metaState,
    });

  if (fetchingRef.current === dataState?.data || dataState?.hasMore === false) {
    return;
  }

  const isStale = () => {
    const latest = dataStore.get();

    return latest?.isLoading === true || latest?.data !== dataState?.data;
  };

  if (prefetchedForRef.current !== dataState?.data) {
    clearPrefetchCache({ prefetchRef });
  }

  fetchingRef.current = dataState?.data;

  try {
    dataStore.set({
      isLoadingMore: true,
    });

    const response = await fetchMoreResponse({
      currentDataLength: currentData.length,
      lastRow: currentData.at(-1),
      pageSize,
      prefetchRef,
      requiredOnLoadMore,
    });

    if (isStale()) return;

    commitFetchMoreSuccess({
      currentData,
      currentTotalRows: dataState?.totalRows,
      dataSelector,
      dataStore,
      dataTotalSelector,
      enablePrefetch,
      pageSize,
      prefetchRef,
      requiredOnLoadMore,
      response,
    });
    prefetchedForRef.current = dataStore.get()?.data;
  } catch (error) {
    if (isStale()) return;

    commitFetchMoreError({
      dataStore,
      error,
      fallback: errorFallback,
    });
  } finally {
    if (fetchingRef.current === dataState?.data) fetchingRef.current = false;
  }
};
