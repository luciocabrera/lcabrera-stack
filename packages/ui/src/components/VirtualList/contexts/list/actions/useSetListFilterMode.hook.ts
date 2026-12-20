import type { ListFilterMode } from '../../../VirtualList.types';

import { resolveListDerivedState } from '../../../utils';
import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';
import {
  INITIAL_LIST_DATA_STATE,
  INITIAL_LIST_STATE,
  NO_ACTIVE_INDEX,
} from '../../VirtualListContext.constants';

export const useSetListFilterMode = () => {
  const { dataStore, listStore } = useVirtualListContextValue();

  return (listFilterMode: ListFilterMode) => {
    const listState = listStore.get() ?? INITIAL_LIST_STATE;
    const dataState = dataStore.get() ?? INITIAL_LIST_DATA_STATE;

    listStore.set({ activeIndex: NO_ACTIVE_INDEX, listFilterMode });
    dataStore.set(
      resolveListDerivedState({
        data: dataState.data,
        hasFetchInitial: listState.hasFetchInitial,
        hasSelectAll: listState.hasSelectAll,
        isLoading: dataState.isLoading,
        isLoadingMore: dataState.isLoadingMore,
        listFilterMode,
        searchTerm: listState.searchTerm,
        selectedValues: dataState.selectedValues,
      }),
    );
  };
};
