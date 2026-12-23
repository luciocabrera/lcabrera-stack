import { getAppScopedCookieKey, readFromCookie } from '#ui/utils/storage';

import { LANGUAGE_COOKIE_NAME } from './language.constants';

type GetLanguageFromCookieArgs<TLanguage extends string> = {
  readonly appId?: string;
  readonly cookieHeader?: string;
  readonly languages: readonly TLanguage[];
};

export const getLanguageFromCookie = <TLanguage extends string>({
  appId,
  cookieHeader,
  languages,
}: GetLanguageFromCookieArgs<TLanguage>) => {
  const saved = readFromCookie({
    cookieString: cookieHeader,
    key: getAppScopedCookieKey({ appId, key: LANGUAGE_COOKIE_NAME }),
  });

  return languages.find((language) => language === saved);
};
