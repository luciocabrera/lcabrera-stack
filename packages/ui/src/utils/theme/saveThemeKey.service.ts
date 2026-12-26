import { postPersistCookieEntry } from '#ui/routing/actions/postPersistCookieEntry.service';
import { getAppScopedCookieKey } from '#ui/utils/storage';

import { THEME_COOKIE_NAME } from './theme.constants';

type SaveThemeKeyArgs = {
  readonly appId?: string;
  readonly themeKey: string;
};

export const saveThemeKey = ({ appId, themeKey }: SaveThemeKeyArgs) =>
  postPersistCookieEntry({
    isNamedTheme: true,
    key: getAppScopedCookieKey({ appId, key: THEME_COOKIE_NAME }),
    searchParamKey: '',
    searchParamValue: '',
    value: themeKey,
  });
