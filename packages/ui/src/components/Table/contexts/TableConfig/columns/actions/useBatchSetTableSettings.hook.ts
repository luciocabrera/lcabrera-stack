import type {
  SortingState,
  TableDensityPatch,
  TableGroupingState,
  TableTotalsPlacement,
} from '#ui/components/Table/Table.types';

import { usePersistTableUiFlagsAction } from '#ui/components/Table/contexts/TableConfig/meta/actions/usePersistTableUiFlagsAction.hook';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';
import { useStartingSorting } from '#ui/components/Table/hooks/useStartingSorting.hook';

import type { BatchTableSettingsUpdate } from './utils/resolveBatchTableSettingsUpdate.util';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';
import { useSaveColumnWidths } from './hooks/useSaveColumnWidths.hook';
import { resolveBatchSettingsPlan } from './utils';

type BatchSetTableSettingsArgs<TData> = {
  readonly densityPatch?: TableDensityPatch;
  readonly grouping: TableGroupingState;
  readonly settings: BatchTableSettingsUpdate<TData>;
  readonly totalsPlacement: TableTotalsPlacement;
};

export const useBatchSetTableSettings = <TData = Record<string, unknown>>() => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue<TData>();
  const { dataStore } = useTableDataContextValue();
  const persistTableState = usePersistTableStateAction();
  const startingSorting = useStartingSorting();
  const persistUiFlags = usePersistTableUiFlagsAction();
  const saveColumnWidths = useSaveColumnWidths<TData>();

  return ({
    densityPatch,
    grouping,
    settings,
    totalsPlacement,
  }: BatchSetTableSettingsArgs<TData>) => {
    const plan = resolveBatchSettingsPlan<TData>({
      columnsState: columnsStore.get(),
      currentGrouping: groupingStore.get(),
      data: dataStore.get().data,
      densityPatch,
      grouping,
      metaState: metaStore.get(),
      settings,
      startingSorting: startingSorting as SortingState<TData>,
      totalsPlacement,
    });
    const didPersist = persistTableState(plan.persistRequest);

    if (!didPersist) {
      return;
    }

    if (plan.hasLiveQueryChanged) {
      dataStore.set({ isLoading: true });
    }

    columnsStore.set(plan.resolvedUpdate);
    saveColumnWidths();

    if (plan.committedGrouping !== undefined) {
      groupingStore.set(plan.committedGrouping);
    }

    if (plan.separateUiFlags !== undefined) {
      persistUiFlags(plan.separateUiFlags);
    }

    if (
      plan.isDefaultSortingActive !== undefined ||
      plan.closesSettings ||
      plan.hasDensityChanged
    ) {
      metaStore.set({
        ...plan.nextStatePatch,
        ...(plan.isDefaultSortingActive !== undefined && {
          isDefaultSortingActive: plan.isDefaultSortingActive,
        }),
      });
    }
  };
};
