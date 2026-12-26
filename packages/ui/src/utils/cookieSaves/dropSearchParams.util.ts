import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

export const dropSearchParams = (entries: readonly PersistCookieEntry[]) =>
  entries
    .filter(({ key }) => key)
    .map((entry) => ({ ...entry, searchParamKey: '', searchParamValue: '' }));
