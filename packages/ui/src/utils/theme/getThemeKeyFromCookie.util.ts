import type { AppThemes } from '#ui/types/theme.types';

import { getAppScopedCookieKey, readFromCookie } from '#ui/utils/storage';

import { listThemeChoices } from './listThemeChoices.util';
import { THEME_COOKIE_NAME } from './theme.constants';

type GetThemeKeyFromCookieArgs = {
  readonly appId?: string;
  readonly cookieHeader?: string;
  readonly themes: AppThemes;
};

export const getThemeKeyFromCookie = ({
  appId,
  cookieHeader,
  themes,
}: GetThemeKeyFromCookieArgs) => {
  const saved = readFromCookie({
    cookieString: cookieHeader,
    key: getAppScopedCookieKey({ appId, key: THEME_COOKIE_NAME }),
  });

  return listThemeChoices(themes)
    .map(({ key }) => key)
    .find((key) => encodeURIComponent(key) === saved);
};
