import { use } from 'react';

import type { SortingState } from '#ui/components/Table/Table.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';

import { useTableDrawerContextValue } from '../useTableDrawerContextValue.hook';

export const useSetColumnsSortings = () => {
  const { columnsStore } = useTableDrawerContextValue();
  const { sortMode } = use(TablePresentationContext);

  return (sorting: SortingState) => {
    const sortableSorting = sorting.filter((s) => s.columnKey !== 'actions');

    columnsStore.set({
      sorting:
        sortMode === 'single' ? sortableSorting.slice(-1) : sortableSorting,
    });
  };
};
