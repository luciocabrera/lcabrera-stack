import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useStartingSorting } from '#ui/components/Table/hooks/useStartingSorting.hook';

import { useTableDrawerContextValue } from '../useTableDrawerContextValue.hook';

export const useResetSorting = () => {
  const { columnsStore } = useTableConfigContextValue();
  const { columnsStore: columnsDrawerStore } = useTableDrawerContextValue();
  const startingSorting = useStartingSorting();

  return () => {
    columnsDrawerStore.set({
      sorting:
        startingSorting.length === 0
          ? (columnsStore.get()?.sorting ?? [])
          : startingSorting,
    });
  };
};
