import { use } from 'react';

import { usePersistTableUiFlagsAction } from '#ui/components/Table/contexts/TableConfig/meta/actions/usePersistTableUiFlagsAction.hook';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';
import {
  getColumnSettingsNextStatePatch,
  getHasQueryChanged,
} from '#ui/components/Table/utils';
import { toColumnAxisDerivationArgs } from '#ui/components/Table/utils/toColumnAxisDerivationArgs.util';

import type { BatchColumnSettingsUpdate } from './utils/resolveBatchColumnSettingsUpdate.util';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';
import { useSaveColumnWidths } from './hooks/useSaveColumnWidths.hook';
import {
  buildPersistencePayload,
  isDefaultSortingKept,
  resolveBatchColumnSettingsUpdate,
} from './utils';

export const useBatchSetColumnSettings = <TData>() => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue<TData>();
  const { dataStore } = useTableDataContextValue<TData>();
  const persistTableState = usePersistTableStateAction();
  const persistUiFlags = usePersistTableUiFlagsAction();
  const saveColumnWidths = useSaveColumnWidths<TData>();
  const { sortMode } = use(TablePresentationContext);

  return (settings: BatchColumnSettingsUpdate<TData>) => {
    const columnsState = columnsStore.get();
    const grouping = groupingStore.get();
    const metaState = metaStore.get();
    const isDefaultSortingActive = metaState?.isDefaultSortingActive === true;
    const persistenceKey = metaState?.persistenceKey ?? '';
    const resolvedUpdate = resolveBatchColumnSettingsUpdate<TData>({
      aggregates: grouping.aggregates,
      columnsState,
      groupingKeys: grouping.keys,
      ...(isDefaultSortingActive && { isDefaultSortingActive }),
      settings,
      sortMode,
      ...toColumnAxisDerivationArgs({
        columnAxis: grouping.columnAxis,
        data: dataStore.get().data,
      }),
    });
    const isDefaultKept = isDefaultSortingKept<TData>({
      currentSorting: columnsState.sorting,
      metaState,
      nextSorting: resolvedUpdate.sorting,
    });
    const hasQueryChanged = getHasQueryChanged<TData>({
      columnsState,
      nextColumnFilters: resolvedUpdate.columnFilters,
      nextSorting: resolvedUpdate.sorting,
    });

    const didPersist = persistTableState(
      buildPersistencePayload<TData>({
        columnFilters: resolvedUpdate.columnFilters,
        columnOrder: resolvedUpdate.columnOrder,
        columnPinning: resolvedUpdate.columnPinning,
        columnSizing: resolvedUpdate.columnSizing,
        ...(metaState?.hasDefaultFilters === true && {
          hasDefaultFilters: true,
        }),
        ...(metaState?.hasDefaultSorting === true && {
          hasDefaultSorting: true,
        }),
        ...(isDefaultKept && { isDefaultSortingKept: true }),
        persistenceKey,
        sorting: resolvedUpdate.sorting,
      }),
    );

    if (!didPersist) return;

    if (hasQueryChanged) {
      dataStore.set({
        isLoading: true,
      });
    }

    columnsStore.set(resolvedUpdate);
    saveColumnWidths();
    const nextStatePatch = getColumnSettingsNextStatePatch({ metaState });

    persistUiFlags({
      currentState: metaState,
      nextStatePatch,
    });
    metaStore.set({
      ...nextStatePatch,
      ...(isDefaultSortingActive && { isDefaultSortingActive: isDefaultKept }),
    });
  };
};
