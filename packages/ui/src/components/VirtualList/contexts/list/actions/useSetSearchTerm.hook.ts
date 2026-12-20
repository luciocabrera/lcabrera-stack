import { resolveListDerivedState } from '../../../utils';
import { getFirstMatchIndex } from '../../../utils/getFirstMatchIndex.util';
import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';
import {
  INITIAL_LIST_DATA_STATE,
  INITIAL_LIST_STATE,
} from '../../VirtualListContext.constants';

export const useSetSearchTerm = () => {
  const { dataStore, listStore } = useVirtualListContextValue();

  return (searchTerm: string) => {
    const listState = listStore.get() ?? INITIAL_LIST_STATE;
    const dataState = dataStore.get() ?? INITIAL_LIST_DATA_STATE;

    const derivedState = resolveListDerivedState({
      data: dataState.data,
      hasFetchInitial: listState.hasFetchInitial,
      hasSelectAll: listState.hasSelectAll,
      isLoading: dataState.isLoading,
      isLoadingMore: dataState.isLoadingMore,
      listFilterMode: listState.listFilterMode,
      searchTerm,
      selectedValues: dataState.selectedValues,
    });

    listStore.set({
      activeIndex: getFirstMatchIndex({ ...derivedState, searchTerm }),
      searchTerm,
    });
    dataStore.set(derivedState);
  };
};
