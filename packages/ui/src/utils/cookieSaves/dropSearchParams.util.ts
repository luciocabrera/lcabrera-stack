import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

export const dropSearchParams = (entries: readonly PersistCookieEntry[]) =>
  entries.flatMap(({ key, value = '' }) =>
    key ? [buildPersistCookieEntry({ key, value })] : [],
  );
