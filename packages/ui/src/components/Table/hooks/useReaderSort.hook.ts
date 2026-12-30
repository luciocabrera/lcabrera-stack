import { use } from 'react';

import { useRestoreStartingSort } from '#ui/components/Table/contexts/TableConfig/columns/actions/useRestoreStartingSort.hook';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetColumnsSorting } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { InitialSortingContext } from '#ui/components/Table/contexts/TableConfig/InitialSortingContext.context';
import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { hasSameSorting } from '#ui/components/Table/utils/hasSameSorting.util';

export const useReaderSort = () => {
  const columns = useGetColumns<Record<string, unknown>>();
  const sorting = useGetColumnsSorting<Record<string, unknown>>();
  const initialSorting = use(InitialSortingContext) ?? [];
  const isDefaultSortingActive = useMetaStore(
    (state) => state.isDefaultSortingActive === true,
  );
  const restore = useRestoreStartingSort();
  const isStartingSort =
    isDefaultSortingActive ||
    hasSameSorting({ left: [...initialSorting], right: sorting });

  return {
    labels: isStartingSort
      ? []
      : sorting.map(
          ({ columnKey }) =>
            columns.find(({ key }) => key === columnKey)?.label ?? columnKey,
        ),
    restore,
  };
};
