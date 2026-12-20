import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { UseFetchFilterDataArgs } from './useFetchFilterData.types';

import { useFiltersDataContextValue } from '../../useFiltersDataContextValue.hook';
import { fetchInitialFilterData } from './fetchInitialFilterData.util';
import { fetchMoreFilterData } from './fetchMoreFilterData.util';

export const useFetchFilterData = <TData, TResponse>({
  columnKey,
  prefetchRef,
}: UseFetchFilterDataArgs<TData, TResponse>) => {
  const translations = useTranslations();
  const { filtersDataStore } = useFiltersDataContextValue<TData>();
  const { metaStore } = useTableConfigContextValue<TData>();
  const fetchInitial = fetchInitialFilterData<TData, TResponse>({
    columnKey,
    errorFallback: translations.table.filterLoadFailed,
    filtersDataStore,
    metaStore,
    prefetchRef,
  });

  const fetchMore = fetchMoreFilterData<TData, TResponse>({
    columnKey,
    errorFallback: translations.table.loadMoreFailed,
    filtersDataStore,
    metaStore,
    prefetchRef,
  });

  return { fetchInitial, fetchMore };
};
