import { use } from 'react';

import { InitialSortingContext } from '#ui/components/Table/contexts/TableConfig/InitialSortingContext.context';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';

export const useRestoreStartingSort = () => {
  const { columnsStore, metaStore } = useTableConfigContextValue();
  const { dataStore } = useTableDataContextValue();
  const initialSorting = use(InitialSortingContext) ?? [];
  const persistTableState = usePersistTableStateAction();

  return () => {
    const isPersisted = persistTableState({
      entries: [{ searchParamKey: 'sorting', searchParamValue: '' }],
      isSilent: true,
      searchStep: 'add',
    });

    if (!isPersisted) return;

    const meta = metaStore.get();

    dataStore.set({ isLoading: true });
    columnsStore.set({ sorting: [...initialSorting] });
    metaStore.set({
      drawersSyncNonce: (meta?.drawersSyncNonce ?? 0) + 1,
      ...(meta?.hasDefaultSorting === true && { isDefaultSortingActive: true }),
    });
  };
};
