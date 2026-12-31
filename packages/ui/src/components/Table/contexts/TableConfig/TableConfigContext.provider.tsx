import { useEffect, useEffectEvent } from 'react';

import type {
  TableColumnsState,
  TableGroupExpansionState,
  TableGroupingState,
  TableMetaState,
} from '#ui/components/Table/Table.types';

import { limitSortingToSortMode } from '#ui/components/Table/utils/limitSortingToSortMode.util';
import { useStore } from '#ui/hooks';
import { ProvideStoreContext } from '#ui/hooks/utils/provideStoreContext.util';
import { syncStoreFromProps } from '#ui/hooks/utils/syncStoreFromProps.util';

import type {
  TableConfigContextValue,
  TableConfigProviderProps,
} from './TableConfigContext.types';

import { DeclaredColumnsContext } from './DeclaredColumnsContext.context';
import { InitialSortingContext } from './InitialSortingContext.context';
import { TableConfigContext } from './TableConfigContext.context';
import {
  getInitialColumnsState,
  getInitialExpansionState,
  getInitialGroupingState,
  getInitialMetaState,
} from './utils';
import { syncColumnsStoreFromProps } from './utils/syncColumnsStoreFromProps.util';
import { toExpansionSettings } from './utils/toExpansionSettings.util';

export const TableConfigProvider = <TData extends Record<string, unknown>>({
  children,
  columnAxisEmitted,
  columnsState,
  groupingState,
  initialColumnSizing,
  initialSorting,
  layout,
  metaState,
  sortMode,
}: TableConfigProviderProps<TData>) => {
  const seededSorting =
    columnsState?.sorting ??
    (initialSorting === undefined ? undefined : [...initialSorting]);
  const isStartingInInitialSorting =
    columnsState?.sorting === undefined && Boolean(initialSorting?.length);
  const normalizedMetaState = getInitialMetaState({
    ...(isStartingInInitialSorting && { isDefaultSortingActive: true }),
    ...metaState,
  });
  const normalizedGroupingState = getInitialGroupingState({
    ...groupingState,
  });
  const normalizedColumnsState = getInitialColumnsState<TData>({
    columnSizing: initialColumnSizing,
    ...columnsState,
    ...(seededSorting !== undefined && {
      sorting: limitSortingToSortMode({
        sorting: seededSorting,
        sortMode,
      }),
    }),
    aggregates: normalizedGroupingState.aggregates,
    crud: metaState?.crud,
    groupingKeys: normalizedGroupingState.keys,
    layout,
    ...(normalizedGroupingState.columnAxis !== undefined && {
      columnAxis: normalizedGroupingState.columnAxis,
    }),
    ...(columnAxisEmitted !== undefined && { columnAxisEmitted }),
  });

  const columnsStore = useStore<TableColumnsState<TData>>(
    normalizedColumnsState,
  );
  const metaStore = useStore<TableMetaState>(normalizedMetaState);
  const groupingStore = useStore<TableGroupingState>(normalizedGroupingState);
  const expansionStore = useStore<TableGroupExpansionState>(
    getInitialExpansionState(toExpansionSettings(metaState)),
  );

  const resyncColumns = useEffectEvent(() => {
    syncColumnsStoreFromProps({
      columnAxisEmitted,
      columnsState,
      columnsStore,
      groupingStore,
      layout,
      metaStore,
      sortMode,
    });
  });

  useEffect(() => {
    syncStoreFromProps({
      next: getInitialGroupingState({ ...groupingState }),
      store: groupingStore,
    });
    resyncColumns();
  }, [groupingState, groupingStore]);

  useEffect(() => {
    syncStoreFromProps({
      next: getInitialMetaState({ ...metaStore.get(), ...metaState }),
      store: metaStore,
    });
    resyncColumns();
  }, [metaState, metaStore]);

  useEffect(() => {
    syncColumnsStoreFromProps({
      columnAxisEmitted,
      columnsState,
      columnsStore,
      groupingStore,
      layout,
      metaStore,
      sortMode,
    });
  }, [
    columnAxisEmitted,
    columnsState,
    columnsStore,
    groupingStore,
    layout,
    metaStore,
    sortMode,
  ]);

  useEffect(() => {
    syncStoreFromProps({
      next: toExpansionSettings(metaState),
      store: expansionStore,
    });
  }, [expansionStore, metaState]);

  const value: TableConfigContextValue<TData> = {
    columnsStore,
    expansionStore,
    groupingStore,
    metaStore,
  };

  return (
    <ProvideStoreContext context={TableConfigContext} value={value}>
      <ProvideStoreContext
        context={DeclaredColumnsContext}
        value={columnsState?.columns}
      >
        <ProvideStoreContext
          context={InitialSortingContext}
          value={initialSorting}
        >
          {children}
        </ProvideStoreContext>
      </ProvideStoreContext>
    </ProvideStoreContext>
  );
};
