import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';
import { getAppScopedCookieKey } from '#ui/utils/storage';

import { LANGUAGE_COOKIE_NAME } from './language.constants';

type SaveLanguagePreferenceArgs = {
  readonly appId?: string;
  readonly language: string;
};

export const saveLanguagePreference = ({
  appId,
  language,
}: SaveLanguagePreferenceArgs) => {
  const entry = buildPersistCookieEntry({
    key: getAppScopedCookieKey({ appId, key: LANGUAGE_COOKIE_NAME }),
    value: language,
  });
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
