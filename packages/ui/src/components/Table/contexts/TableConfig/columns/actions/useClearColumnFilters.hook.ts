import type { DataKey } from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { getNewColumnFiltersBasedOnColumnKey } from '#ui/components/Table/utils/getNewColumnFiltersBasedOnColumnKey.util';

import { useCommitColumnFilters } from './hooks/useCommitColumnFilters.hook';

export const useClearColumnFilters = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();
  const commitColumnFilters = useCommitColumnFilters<TData>();

  return (columnKeys: readonly DataKey<TData>[]) => {
    const current = columnsStore.get().columnFilters;
    const columnFilters = columnKeys.reduce(
      (columnFiltersState, columnKey) =>
        getNewColumnFiltersBasedOnColumnKey<TData>({
          columnFiltersState,
          columnKey,
        }),
      current,
    );

    if (columnFilters !== current)
      commitColumnFilters({ columnFilters, searchStep: 'add' });
  };
};
