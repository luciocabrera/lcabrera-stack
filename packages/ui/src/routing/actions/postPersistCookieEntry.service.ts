import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

import type { PersistCookieEntry } from './routing.types';

export const postPersistCookieEntry = (entry: PersistCookieEntry) => {
  const body = new FormData();
  body.set(
    'currentUrl',
    `${globalThis.location.pathname}${globalThis.location.search}`,
  );
  body.set('entries', JSON.stringify([entry]));

  return globalThis.fetch(PERSIST_COOKIE_ACTION, {
    body,
    keepalive: true,
    method: 'POST',
  });
};
