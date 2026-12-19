import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { getGlobalSettingsFromCookie } from '#ui/utils/globalSettings';
import { getLanguageFromCookie } from '#ui/utils/language/getLanguageFromCookie.util';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';
import { getRequestCspNonce } from '#ui/utils/security';
import { getThemeFromCookie } from '#ui/utils/theme';

type GetRootLoaderDataArgs = {
  readonly appId?: string;
  /** The language of a reader who has not picked one. Defaults to `en`. */
  readonly defaultLanguage?: string;
  /** The languages a reader can pick; a saved one outside the list is ignored. */
  readonly languages?: readonly string[];
  readonly request: Request;
};

export const getRootLoaderData = ({
  appId,
  defaultLanguage = DEFAULT_LANGUAGE,
  languages = [],
  request,
}: GetRootLoaderDataArgs) => {
  const cspNonce = getRequestCspNonce(request);
  const cookieHeader = request.headers.get('Cookie');
  const globalSettings = getGlobalSettingsFromCookie({
    appId,
    cookieString: cookieHeader ?? undefined,
    fallback: INITIAL_GLOBAL_SETTINGS,
  });
  const language =
    getLanguageFromCookie({
      appId,
      cookieHeader: cookieHeader ?? undefined,
      languages,
    }) ?? defaultLanguage;
  const theme = getThemeFromCookie({
    appId,
    cookieHeader: cookieHeader ?? undefined,
  });

  return { cspNonce, globalSettings, language, theme };
};
