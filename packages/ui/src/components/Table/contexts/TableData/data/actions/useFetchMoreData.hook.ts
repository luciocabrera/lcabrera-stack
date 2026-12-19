import { useRef } from 'react';

import type { PrefetchCache } from '#ui/types/ui.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { FetchMoreDataArgs } from './fetchMoreData.types';

import { useTableDataContextValue } from '../useTableDataContextValue.hook';
import { executeFetchMore } from './executeFetchMore.util';

export const useFetchMoreData = <TData, TResponse>() => {
  const labels = useLabels();
  const { dataStore } = useTableDataContextValue<TData>();
  const { metaStore } = useTableConfigContextValue<TData>();
  const isFetchingRef = useRef(false);
  const prefetchRef = useRef<PrefetchCache<TResponse>>({
    data: undefined,
    promise: undefined,
    skip: -1,
  });

  return (args: FetchMoreDataArgs<TData, TResponse>) =>
    executeFetchMore({
      args,
      dataStore,
      errorFallback: labels.table.loadMoreFailed,
      isFetchingRef,
      metaStore,
      prefetchRef,
    });
};
