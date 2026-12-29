import type { DataKey } from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';

import type { SearchHistoryStep } from './searchHistoryStep.types';

import { usePersistTableStateAction } from './hooks/usePersistTableStateAction.hook';
import { resolveColumnFilterUpdate } from './utils';

type SetColumnFilterArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly filter?: ColumnFilter;
  /** Shows no message, and adds a history step or replaces the current one. */
  readonly searchStep?: SearchHistoryStep;
};

export const useSetColumnFilter = <TData>() => {
  const { columnsStore, metaStore } = useTableConfigContextValue<TData>();
  const { dataStore } = useTableDataContextValue();
  const persistTableState = usePersistTableStateAction();

  return ({ columnKey, filter, searchStep }: SetColumnFilterArgs<TData>) => {
    const columnsState = columnsStore.get();

    const { columnFilters, persistenceEntry } =
      resolveColumnFilterUpdate<TData>({
        columnFiltersState: columnsState?.columnFilters,
        columnKey,
        filter,
        hasDefaultFilters: metaStore.get()?.hasDefaultFilters === true,
      });

    if (
      !persistTableState(
        searchStep === undefined
          ? persistenceEntry
          : { entries: [persistenceEntry], isSilent: true, searchStep },
      )
    )
      return;

    dataStore.set({ isLoading: true });

    columnsStore.set({ columnFilters });
  };
};
