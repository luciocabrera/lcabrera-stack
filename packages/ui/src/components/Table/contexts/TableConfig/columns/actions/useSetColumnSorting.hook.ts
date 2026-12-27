import { use } from 'react';

import type { TableSortMode } from '#ui/components/Table/Table.types';
import type { Sorting } from '#ui/types/ui.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';
import { toColumnAxisDerivationArgs } from '#ui/components/Table/utils/toColumnAxisDerivationArgs.util';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';
import { getPinningActionContext, resolveColumnSortingUpdate } from './utils';

type SetColumnSortingArgs<TData> = Sorting<TData> & {
  readonly sortMode?: TableSortMode;
};

export const useSetColumnSorting = <TData>() => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue<TData>();
  const { dataStore } = useTableDataContextValue();
  const persistTableState = usePersistTableStateAction();
  const { sortMode: tableSortMode } = use(TablePresentationContext);

  return ({
    columnKey,
    direction,
    sortMode = tableSortMode,
  }: SetColumnSortingArgs<TData>) => {
    const {
      columnOrder,
      columnPinning,
      columns,
      columnSizing,
      columnVisibility,
      drawersSyncNonce,
      hasDefaultSorting,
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
      sort: { columnKey, direction },
      sortMode,
      ...toColumnAxisDerivationArgs({
        columnAxis: grouping.columnAxis,
        data: dataStore.get().data,
      }),
    });

    if (
      result.kind !== 'updated' ||
      !persistTableState(result.persistenceEntry)
    )
      return;

    dataStore.set({ isLoading: true });

    columnsStore.set({ ...result.viewState, sorting: result.sorting });

    metaStore.set({ drawersSyncNonce: drawersSyncNonce + 1 });
  };
};
