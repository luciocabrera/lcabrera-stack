import { useRef } from 'react';

import type { PrefetchCache } from '#ui/types/ui.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FetchMoreDataArgs } from './fetchMoreData.types';

import { useTableDataContextValue } from '../useTableDataContextValue.hook';
import { executeFetchMore } from './executeFetchMore.util';

export const useFetchMoreData = <TData, TResponse>() => {
  const translations = useTranslations();
  const { dataStore } = useTableDataContextValue<TData>();
  const { metaStore } = useTableConfigContextValue<TData>();
  const fetchingRef = useRef<false | readonly TData[] | undefined>(false);
  const prefetchedForRef = useRef<readonly TData[] | undefined>(undefined);
  const prefetchRef = useRef<PrefetchCache<TResponse>>({
    data: undefined,
    promise: undefined,
    skip: -1,
  });

  return (args: FetchMoreDataArgs<TData, TResponse>) =>
    executeFetchMore({
      args,
      dataStore,
      errorFallback: translations.table.loadMoreFailed,
      fetchingRef,
      metaStore,
      prefetchedForRef,
      prefetchRef,
    });
};
