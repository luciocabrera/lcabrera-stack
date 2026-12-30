import { useLayoutEffect } from 'react';

import type { TableDataState } from '#ui/components/Table/Table.types';

import { useStore } from '#ui/hooks';
import { ProvideStoreContext } from '#ui/hooks/utils/provideStoreContext.util';
import { syncStoreFromProps } from '#ui/hooks/utils/syncStoreFromProps.util';

import type {
  SyncedRowsState,
  TableDataContextValue,
  TableDataProviderProps,
} from './TableDataContext.types';

import { IncomingRowsContext } from './IncomingRowsContext.context';
import { TableDataContext } from './TableDataContext.context';
import { getInitialDataState } from './utils';

export const TableDataProvider = <TData extends Record<string, unknown>>({
  children,
  dataState,
}: TableDataProviderProps<TData>) => {
  const initialDataState = getInitialDataState<TData>(dataState ?? {});
  const dataStore = useStore<TableDataState<TData>>(initialDataState);
  const { data, error, isLoading, isLoadingMore, totalRows } = dataState ?? {};
  const unfilteredRows = dataState?.unfilteredRows;
  const syncedRowsStore = useStore<SyncedRowsState>({ rows: data });

  useLayoutEffect(() => {
    syncedRowsStore.set({ rows: data });
    syncStoreFromProps({
      next: getInitialDataState<TData>({
        ...(data !== undefined && { data }),
        error,
        ...(isLoading !== undefined && { isLoading }),
        ...(isLoadingMore !== undefined && { isLoadingMore }),
        ...(totalRows !== undefined && { totalRows }),
        ...(unfilteredRows !== undefined && { unfilteredRows }),
      }),
      store: dataStore,
    });
  }, [
    data,
    dataStore,
    error,
    isLoading,
    isLoadingMore,
    syncedRowsStore,
    totalRows,
    unfilteredRows,
  ]);

  const value: TableDataContextValue<TData> = { dataStore };

  return (
    <ProvideStoreContext context={TableDataContext} value={value}>
      <IncomingRowsContext value={{ rows: data, syncedRowsStore }}>
        {children}
      </IncomingRowsContext>
    </ProvideStoreContext>
  );
};
