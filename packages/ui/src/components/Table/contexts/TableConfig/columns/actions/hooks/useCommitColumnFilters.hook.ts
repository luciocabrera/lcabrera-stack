import type { ColumnFiltersState } from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDataContextValue } from '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook';
import {
  serializeExplicitFiltersToURL,
  serializeFiltersToURL,
} from '#ui/utils/urlState';

import type { SearchHistoryStep } from '../searchHistoryStep.types';

import { usePersistTableStateAction } from './usePersistTableStateAction.hook';

type CommitColumnFiltersArgs<TData> = {
  readonly columnFilters: ColumnFiltersState<TData>;
  readonly searchStep: SearchHistoryStep | undefined;
};

export const useCommitColumnFilters = <TData>() => {
  const { columnsStore, metaStore } = useTableConfigContextValue<TData>();
  const { dataStore } = useTableDataContextValue();
  const persistTableState = usePersistTableStateAction();

  return ({ columnFilters, searchStep }: CommitColumnFiltersArgs<TData>) => {
    const serialize =
      metaStore.get()?.hasDefaultFilters === true
        ? serializeExplicitFiltersToURL
        : serializeFiltersToURL;
    const persistenceEntry = {
      searchParamKey: 'filters',
      searchParamValue: serialize(columnFilters),
    };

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
