import { useEffect, useEffectEvent, useId, useRef } from 'react';

import { useStore } from '#ui/hooks';
import { syncStoreFromProps } from '#ui/hooks/utils/syncStoreFromProps.util';

import type {
  VirtualListDataStoreState,
  VirtualListState,
} from '../VirtualList.types';
import type {
  VirtualListContextValue,
  VirtualListProviderProps,
} from './VirtualListContext.types';

import { getInitialListDataState, getInitialListState } from './utils';
import {
  INITIAL_LIST_STATE,
  NO_ACTIVE_INDEX,
} from './VirtualListContext.constants';
import { VirtualListContext } from './VirtualListContext.context';

export const VirtualListProvider = ({
  children,
  dataState,
  filter,
  listState,
}: VirtualListProviderProps) => {
  const {
    hasSelectAll = true,
    onChange,
    onFetchInitial,
    onFetchMore,
  } = listState;

  const hasFetchInitial = Boolean(onFetchInitial);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const generatedListboxId = useId();
  const listboxId =
    listState.listboxId ?? `virtual-list-listbox-${generatedListboxId}`;

  const listStore = useStore<VirtualListState>(
    getInitialListState({ ...listState, listboxId }),
  );
  const dataStore = useStore<VirtualListDataStoreState>(
    getInitialListDataState({
      dataState,
      filter,
      hasFetchInitial,
      hasSelectAll,
      listFilterMode: INITIAL_LIST_STATE.listFilterMode,
      searchTerm: INITIAL_LIST_STATE.searchTerm,
    }),
  );

  useEffect(() => {
    const uiState = listStore.get();

    syncStoreFromProps({
      next: getInitialListState({
        ...listState,
        activeIndex: uiState.activeIndex,
        isTopAttached: uiState.isTopAttached,
        listboxId,
        listFilterMode: uiState.listFilterMode,
        searchTerm: uiState.searchTerm,
      }),
      store: listStore,
    });
  }, [listboxId, listState, listStore]);

  useEffect(() => {
    const uiState = listStore.get();

    const nextDataState = getInitialListDataState({
      dataState,
      filter,
      hasFetchInitial,
      hasSelectAll,
      listFilterMode: uiState.listFilterMode,
      searchTerm: uiState.searchTerm,
    });

    syncStoreFromProps({ next: nextDataState, store: dataStore });

    if (uiState.activeIndex >= nextDataState.totalItems) {
      listStore.set({ activeIndex: NO_ACTIVE_INDEX });
    }
  }, [dataState, dataStore, filter, hasFetchInitial, hasSelectAll, listStore]);

  const fetchInitial = useEffectEvent((signal: AbortSignal) => {
    void onFetchInitial?.(signal);
  });

  useEffect(() => {
    if (!hasFetchInitial) return;

    const controller = new AbortController();
    fetchInitial(controller.signal);
    return () => {
      controller.abort();
    };
  }, [hasFetchInitial]);

  const value: VirtualListContextValue = {
    dataStore,
    listStore,
    onChange,
    onFetchMore,
    searchInputRef,
  };

  return <VirtualListContext value={value}>{children}</VirtualListContext>;
};
