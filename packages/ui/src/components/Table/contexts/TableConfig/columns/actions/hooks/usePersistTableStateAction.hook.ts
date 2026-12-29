import { use } from 'react';

import type { TablePersistenceEntry } from '#ui/components/Table/Table.types';
import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import { resolvePersistenceEntries } from '#ui/components/Table/contexts/TableConfig/columns/actions/utils';
import { TablePersistenceContext } from '#ui/components/Table/contexts/TableConfig/TablePersistenceContext.context';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { TABLE_NESTED_URL_STATE_PREFIX } from '#ui/components/Table/Table.constants';
import { serializeStateSlice } from '#ui/components/Table/utils';
import { MAX_COOKIE_ENTRY_VALUE_LENGTH } from '#ui/constants/globalSettings.constants';
import { useNotifyAction } from '#ui/contexts/NotificationContext/actions';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SearchHistoryStep } from '../searchHistoryStep.types';

type PersistTableStateArgs =
  | readonly TablePersistenceEntry[]
  | TablePersistenceEntry
  | {
      readonly cookieEntries?: readonly PersistCookieEntry[];
      readonly entries: readonly TablePersistenceEntry[];
      readonly isSilent?: boolean;
      readonly searchStep?: SearchHistoryStep;
    };

const SEARCH_PERSISTERS = {
  add: 'tableSearch',
  replace: 'tableSearchChange',
} as const satisfies Record<SearchHistoryStep, string>;

const isEntryList = (
  args: PersistTableStateArgs,
): args is readonly TablePersistenceEntry[] => Array.isArray(args);

const readPersistRequest = (args: PersistTableStateArgs) => {
  if (isEntryList(args)) {
    return {
      cookieEntries: [],
      entries: args,
      isSilent: false,
      searchStep: undefined,
    };
  }

  if ('entries' in args) {
    return {
      cookieEntries: args.cookieEntries ?? [],
      entries: args.entries,
      isSilent: args.isSilent === true,
      searchStep: args.searchStep,
    };
  }

  return {
    cookieEntries: [],
    entries: [args],
    isSilent: false,
    searchStep: undefined,
  };
};

export const usePersistTableStateAction = () => {
  const translations = useTranslations();
  const { metaStore } = useTableConfigContextValue();
  const persistence = use(TablePersistenceContext);
  const notify = useNotifyAction();

  return (args: PersistTableStateArgs) => {
    if (persistence === undefined) return true;

    const { cookieEntries, entries, isSilent, searchStep } =
      readPersistRequest(args);
    const meta = metaStore.get();
    const appId = meta?.appId;
    const paramPrefix =
      meta?.isUrlStateNested === true ? TABLE_NESTED_URL_STATE_PREFIX : '';

    const persistedEntries = resolvePersistenceEntries({
      entries,
      isColumnLayoutTransient: meta?.isColumnLayoutTransient === true,
    });

    const serializedEntries = persistedEntries.map(
      ({
        persistenceKey,
        searchParamKey,
        searchParamValue = '',
        slice,
        valueSlice,
      }) => {
        const { key, value } =
          persistenceKey && slice
            ? serializeStateSlice({
                appId,
                persistenceKey,
                slice,
                value: valueSlice,
              })
            : { key: undefined, value: undefined };

        return {
          key,
          searchParamKey: searchParamKey
            ? `${paramPrefix}${searchParamKey}`
            : '',
          searchParamValue,
          value,
        };
      },
    );

    const payload = [...serializedEntries, ...cookieEntries];
    const entriesString = JSON.stringify(payload);
    if (entriesString.length > MAX_COOKIE_ENTRY_VALUE_LENGTH) {
      notify({
        durationMs: 10_000,
        message: translations.table.stateTooLarge,
        title: translations.table.stateTooLargeTitle,
        variant: 'error' as const,
      });
      return false;
    }
    if (payload.length === 0) {
      return true;
    }

    if (!isSilent) {
      notify({
        durationMs: 10_000,
        message: translations.table.stateSaved,
        title: translations.table.stateSavedTitle,
        variant: 'success' as const,
      });
    }

    const persister =
      searchStep === undefined ? 'tableState' : SEARCH_PERSISTERS[searchStep];

    persistence[persister](payload);

    return true;
  };
};
