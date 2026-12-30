import { use } from 'react';

import type { DataKey, TableSortMode } from '#ui/components/Table/Table.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';
import { toColumnAxisDerivationArgs } from '#ui/components/Table/utils/toColumnAxisDerivationArgs.util';

import type { SortingChange } from './utils/resolveColumnSortingUpdate.util';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';
import { getPinningActionContext, resolveColumnSortingUpdate } from './utils';

type SetColumnSortingArgs<TData> = SortingChange<TData> & {
  readonly isSilent?: boolean;
  readonly replacesColumnKey?: DataKey<TData>;
  readonly shouldKeepDefaultSorting?: boolean;
  readonly sortMode?: TableSortMode;
};

export const useSetColumnSorting = <TData>() => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue<TData>();
  const { dataStore } = useTableDataContextValue();
  const persistTableState = usePersistTableStateAction();
  const { sortMode: tableSortMode } = use(TablePresentationContext);

  return ({
    isSilent = false,
    replacesColumnKey,
    shouldKeepDefaultSorting,
    sortMode = tableSortMode,
    ...sort
  }: SetColumnSortingArgs<TData>) => {
    const {
      columnOrder,
      columnPinning,
      columns,
      columnSizing,
      columnVisibility,
      drawersSyncNonce,
      hasDefaultSorting,
      isDefaultSortingActive,
      sorting: existingSorting,
    } = getPinningActionContext<TData>({ columnsStore, metaStore });
    const grouping = groupingStore.get();

    const result = resolveColumnSortingUpdate<TData>({
      aggregates: grouping.aggregates,
      columnOrder,
      columnPinning,
      columns,
      columnSizing,
      columnVisibility,
      existingSorting,
      groupingKeys: grouping.keys,
      hasDefaultSorting,
      isDefaultSortingActive,
      replacesColumnKey,
      shouldKeepDefaultSorting,
      sort,
      sortMode,
      ...toColumnAxisDerivationArgs({
        columnAxis: grouping.columnAxis,
        data: dataStore.get().data,
      }),
    });

    if (result.kind !== 'updated') return;

    const { persistenceEntry } = result;

    if (
      !persistTableState(
        isSilent ? { entries: [persistenceEntry], isSilent } : persistenceEntry,
      )
    )
      return;

    dataStore.set({ isLoading: true });

    columnsStore.set({ ...result.viewState, sorting: result.sorting });

    metaStore.set({
      drawersSyncNonce: drawersSyncNonce + 1,
      ...(isDefaultSortingActive && { isDefaultSortingActive: false }),
    });
  };
};
