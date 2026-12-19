import { getAppScopedCookieKey, readFromCookie } from '#ui/utils/storage';

import { LANGUAGE_COOKIE_NAME } from './language.constants';

type GetLanguageFromCookieArgs = {
  readonly appId?: string;
  readonly cookieHeader?: string;
  readonly languages: readonly string[];
};

export const getLanguageFromCookie = ({
  appId,
  cookieHeader,
  languages,
}: GetLanguageFromCookieArgs) => {
  const saved = readFromCookie({
    cookieString: cookieHeader,
    key: getAppScopedCookieKey({ appId, key: LANGUAGE_COOKIE_NAME }),
  });

  return languages.find((language) => language === saved);
};
