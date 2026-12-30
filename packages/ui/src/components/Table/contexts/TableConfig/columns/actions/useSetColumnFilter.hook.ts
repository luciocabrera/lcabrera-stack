import type { DataKey } from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { getNewColumnFiltersBasedOnColumnKey } from '#ui/components/Table/utils/getNewColumnFiltersBasedOnColumnKey.util';

import type { SearchHistoryStep } from './searchHistoryStep.types';

import { useCommitColumnFilters } from './hooks/useCommitColumnFilters.hook';

type SetColumnFilterArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly filter?: ColumnFilter;
  /** Shows no message, and adds a history step or replaces the current one. */
  readonly searchStep?: SearchHistoryStep;
};

export const useSetColumnFilter = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();
  const commitColumnFilters = useCommitColumnFilters<TData>();

  return ({ columnKey, filter, searchStep }: SetColumnFilterArgs<TData>) => {
    commitColumnFilters({
      columnFilters: getNewColumnFiltersBasedOnColumnKey<TData>({
        columnFilter: filter,
        columnFiltersState: columnsStore.get().columnFilters,
        columnKey,
      }),
      searchStep,
    });
  };
};
