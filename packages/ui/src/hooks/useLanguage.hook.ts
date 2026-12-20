import { use } from 'react';

import { LanguageContext } from '#ui/contexts/LanguageContext';
import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';
import {
  LANGUAGE_COOKIE_NAME,
  PERSIST_LANGUAGE_FETCHER_KEY,
} from '#ui/utils/language/language.constants';
import { getAppScopedCookieKey } from '#ui/utils/storage';

import { usePersistCookieAction } from './usePersistCookieAction.hook';

export const useLanguage = () => {
  const { appId, language } = use(LanguageContext);
  const persistCookie = usePersistCookieAction({
    fetcherKey: PERSIST_LANGUAGE_FETCHER_KEY,
    shouldRevalidate: true,
  });

  const setLanguage = (newLanguage: string) => {
    persistCookie([
      buildPersistCookieEntry({
        key: getAppScopedCookieKey({ appId, key: LANGUAGE_COOKIE_NAME }),
        value: newLanguage,
      }),
    ]);
  };

  return { language, setLanguage };
};
