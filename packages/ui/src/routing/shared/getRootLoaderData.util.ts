import type { RouterContextProvider } from 'react-router';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type { AppThemes, ThemeMode } from '#ui/types/theme.types';

import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { getGlobalSettingsFromCookie } from '#ui/utils/globalSettings';
import { getLanguageFromCookie } from '#ui/utils/language/getLanguageFromCookie.util';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';
import { getRequestCspNonce } from '#ui/utils/security';
import { getThemeFromCookie } from '#ui/utils/theme';
import { getThemeKeyFromCookie } from '#ui/utils/theme/getThemeKeyFromCookie.util';

type GetRootLoaderDataArgs = {
  readonly appId?: string;
  /** The loader's `context`. Without it a nonce set on `cspNonceContext` is not read. */
  readonly context?: Readonly<RouterContextProvider>;
  /** The language of a reader who has not picked one. Defaults to `en`. */
  readonly defaultLanguage?: string;
  /** The languages a reader can pick; a saved one outside the list is ignored. */
  readonly languages?: readonly string[];
  readonly request: Request;
  /** The `themes` of `RootComponent`. `theme` is then the saved key, when it is one of them. */
  readonly themes?: AppThemes;
};

type NamedThemesArgs = GetRootLoaderDataArgs & {
  readonly themes: AppThemes;
};

type NamedThemesLoaderData = RootLoaderData<string> & {
  /** The `appId` the cookies are read under. */
  readonly appId: string | undefined;
};

type RootLoaderData<TTheme extends string> = {
  readonly cspNonce: string | undefined;
  readonly globalSettings: GlobalSettingsState;
  readonly language: string;
  readonly theme: TTheme | undefined;
};

export function getRootLoaderData(args: NamedThemesArgs): NamedThemesLoaderData;
export function getRootLoaderData(
  args: GetRootLoaderDataArgs,
): RootLoaderData<ThemeMode>;
export function getRootLoaderData({
  appId,
  context,
  defaultLanguage = DEFAULT_LANGUAGE,
  languages = [],
  request,
  themes,
}: GetRootLoaderDataArgs) {
  const cspNonce = getRequestCspNonce({ context, request });
  const cookieHeader = request.headers.get('Cookie') ?? undefined;
  const globalSettings = getGlobalSettingsFromCookie({
    appId,
    cookieString: cookieHeader,
    fallback: INITIAL_GLOBAL_SETTINGS,
  });
  const language =
    getLanguageFromCookie({ appId, cookieHeader, languages }) ??
    defaultLanguage;
  const rootData = { cspNonce, globalSettings, language };

  return themes === undefined
    ? { ...rootData, theme: getThemeFromCookie({ appId, cookieHeader }) }
    : {
        ...rootData,
        appId,
        theme: getThemeKeyFromCookie({ appId, cookieHeader, themes }),
      };
}
