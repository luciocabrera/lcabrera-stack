import { useRef } from 'react';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import {
  PERSIST_COLUMN_SIZING_FETCHER_KEY,
  PERSIST_TABLE_STATE_FETCHER_KEY,
  PERSIST_TABLE_UI_FLAGS_FETCHER_KEY,
} from '#ui/constants/globalSettings.constants';
import { usePersistCookieAction } from '#ui/hooks/usePersistCookieAction.hook';

export const useTablePersistence = () => {
  const searchedFromRef = useRef<string>(undefined);
  const addSearch = usePersistCookieAction({
    fetcherKey: PERSIST_TABLE_STATE_FETCHER_KEY,
    shouldRevalidate: true,
  });
  const replaceSearch = usePersistCookieAction({
    fetcherKey: PERSIST_TABLE_STATE_FETCHER_KEY,
    shouldReplace: true,
    shouldRevalidate: true,
  });

  return {
    columnSizing: usePersistCookieAction({
      fetcherKey: PERSIST_COLUMN_SIZING_FETCHER_KEY,
    }),
    tableSearch: (entries: readonly PersistCookieEntry[]) => {
      searchedFromRef.current = globalThis.location.href;
      addSearch(entries);
    },
    tableSearchChange: (entries: readonly PersistCookieEntry[]) => {
      const isFirstStepPending =
        searchedFromRef.current === globalThis.location.href;
      const send = isFirstStepPending ? addSearch : replaceSearch;

      send(entries);
    },
    tableState: usePersistCookieAction({
      fetcherKey: PERSIST_TABLE_STATE_FETCHER_KEY,
    }),
    uiFlags: usePersistCookieAction({
      fetcherKey: PERSIST_TABLE_UI_FLAGS_FETCHER_KEY,
    }),
  };
};
