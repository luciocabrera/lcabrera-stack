import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';
import { postPersistCookieEntry } from '#ui/routing/actions/postPersistCookieEntry.service';
import { getAppScopedCookieKey } from '#ui/utils/storage';

import { LANGUAGE_COOKIE_NAME } from './language.constants';

type SaveLanguagePreferenceArgs = {
  readonly appId?: string;
  readonly language: string;
};

export const saveLanguagePreference = ({
  appId,
  language,
}: SaveLanguagePreferenceArgs) =>
  postPersistCookieEntry(
    buildPersistCookieEntry({
      key: getAppScopedCookieKey({ appId, key: LANGUAGE_COOKIE_NAME }),
      value: language,
    }),
  );
