import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';
import { useStartingSorting } from '#ui/components/Table/hooks/useStartingSorting.hook';
import { deriveColumnViewState } from '#ui/components/Table/utils';
import { toColumnAxisDerivationArgs } from '#ui/components/Table/utils/toColumnAxisDerivationArgs.util';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';
import { getPinningActionContext } from './utils';

export const useRestoreStartingSort = () => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue();
  const { dataStore } = useTableDataContextValue();
  const sorting = useStartingSorting();
  const persistTableState = usePersistTableStateAction();

  return () => {
    const isPersisted = persistTableState({
      entries: [{ searchParamKey: 'sorting', searchParamValue: '' }],
      isSilent: true,
      searchStep: 'add',
    });

    if (!isPersisted) return;

    const {
      columnOrder,
      columnPinning,
      columns,
      columnSizing,
      columnVisibility,
      drawersSyncNonce,
      hasDefaultSorting,
    } = getPinningActionContext({ columnsStore, metaStore });
    const { aggregates, columnAxis, keys } = groupingStore.get();
    const viewState = deriveColumnViewState({
      aggregates,
      columnOrder,
      columnPinning,
      columns,
      columnSizing,
      columnVisibility,
      groupingKeys: keys,
      sorting,
      ...toColumnAxisDerivationArgs({
        columnAxis,
        data: dataStore.get().data,
      }),
    });

    dataStore.set({ isLoading: true });
    const [firstSort] = sorting;

    columnsStore.set({ ...viewState, sorting });
    metaStore.set({
      drawersSyncNonce: drawersSyncNonce + 1,
      ...((hasDefaultSorting || firstSort !== undefined) && {
        isDefaultSortingActive: true,
      }),
    });
  };
};
