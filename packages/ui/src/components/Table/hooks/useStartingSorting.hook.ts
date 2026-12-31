import { use } from 'react';

import { InitialSortingContext } from '#ui/components/Table/contexts/TableConfig/InitialSortingContext.context';
import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { limitSortingToSortMode } from '#ui/components/Table/utils/limitSortingToSortMode.util';

export const useStartingSorting = () => {
  const initialSorting = use(InitialSortingContext) ?? [];
  const { sortMode } = use(TablePresentationContext);
  const startingSorting = useMetaStore((state) => state.startingSorting);

  return limitSortingToSortMode({
    sorting: [...(startingSorting ?? initialSorting)],
    sortMode,
  });
};
