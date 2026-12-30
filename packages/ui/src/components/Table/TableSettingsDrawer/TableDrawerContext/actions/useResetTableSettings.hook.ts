import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useGetTableChoices } from '#ui/components/Table/hooks/useGetTableChoices.hook';
import { useStartingSorting } from '#ui/components/Table/hooks/useStartingSorting.hook';

import { useTableDrawerContextValue } from '../useTableDrawerContextValue.hook';
import { buildBatchTableSettingsUpdate } from './buildBatchTableSettingsUpdate.util';

export const useResetTableSettings = () => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue();
  const choices = useGetTableChoices();
  const {
    choicesStore: choicesDrawerStore,
    columnsStore: columnsDrawerStore,
    densityStore: densityDrawerStore,
    groupingStore: groupingDrawerStore,
  } = useTableDrawerContextValue();
  const startingSorting = useStartingSorting();

  return () => {
    const columnsState = columnsStore.get();
    const { density, headerDensity, titleDensity } = metaStore.get();

    columnsDrawerStore.set({
      ...buildBatchTableSettingsUpdate(columnsState),
      ...(startingSorting.length > 0 && { sorting: startingSorting }),
    });
    choicesDrawerStore.set(choices);
    groupingDrawerStore.set(groupingStore.get());
    densityDrawerStore.set({ density, headerDensity, titleDensity });
  };
};
