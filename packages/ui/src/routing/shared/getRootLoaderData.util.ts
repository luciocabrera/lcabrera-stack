import type { RouterContextProvider } from 'react-router';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type { AppThemes } from '#ui/types/theme.types';

import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { getGlobalSettingsFromCookie } from '#ui/utils/globalSettings';
import { getLanguageFromCookie } from '#ui/utils/language/getLanguageFromCookie.util';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';
import { getRequestCspNonce } from '#ui/utils/security';
import { getTableWidthsFromCookie } from '#ui/utils/tableWidths/getTableWidthsFromCookie.util';
import { getThemeFromCookie } from '#ui/utils/theme';
import { getThemeKeyFromCookie } from '#ui/utils/theme/getThemeKeyFromCookie.util';

type ModeArgs = RootLoaderArgs & {
  readonly themes?: undefined;
};

type NamedThemesArgs = RootLoaderArgs & {
  /** The `themes` of `RootComponent`. `theme` is then the saved key, when it is one of them. */
  readonly themes: AppThemes;
};

type RootLoaderArgs = {
  readonly appId?: string;
  /** The loader's `context`. Without it a nonce set on `cspNonceContext` is not read. */
  readonly context?: Readonly<RouterContextProvider>;
  /** The language of a reader who has not picked one. Defaults to `en`. */
  readonly defaultLanguage?: string;
  /** The languages a reader can pick; a saved one outside the list is ignored. */
  readonly languages?: readonly string[];
  readonly request: Request;
};

const readCookieHeader = (request: Request) =>
  request.headers.get('Cookie') ?? undefined;

const readSharedData = ({
  appId,
  context,
  defaultLanguage = DEFAULT_LANGUAGE,
  languages = [],
  request,
}: RootLoaderArgs) => {
  const cookieHeader = readCookieHeader(request);
  const tableWidths = getTableWidthsFromCookie({ appId, cookieHeader });

  const globalSettings: GlobalSettingsState = {
    ...getGlobalSettingsFromCookie({
      appId,
      cookieString: cookieHeader,
      fallback: INITIAL_GLOBAL_SETTINGS,
    }),
    ...(tableWidths !== undefined && { tableWidths }),
  };

  return {
    cspNonce: getRequestCspNonce({ context, request }),
    globalSettings,
    language:
      getLanguageFromCookie({ appId, cookieHeader, languages }) ??
      defaultLanguage,
  };
};

const readModeData = (args: ModeArgs) => ({
  ...readSharedData(args),
  theme: getThemeFromCookie({
    appId: args.appId,
    cookieHeader: readCookieHeader(args.request),
  }),
});

const readNamedThemeData = (args: NamedThemesArgs) => ({
  ...readSharedData(args),
  appId: args.appId,
  theme: getThemeKeyFromCookie({
    appId: args.appId,
    cookieHeader: readCookieHeader(args.request),
    themes: args.themes,
  }),
});

export function getRootLoaderData(
  args: NamedThemesArgs,
): ReturnType<typeof readNamedThemeData>;
export function getRootLoaderData(
  args: ModeArgs,
): ReturnType<typeof readModeData>;
export function getRootLoaderData(args: ModeArgs | NamedThemesArgs) {
  return args.themes === undefined
    ? readModeData(args)
    : readNamedThemeData(args);
}
