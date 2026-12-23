import type { PagePaths } from '@lcabrera/utils/language/language.types';

import { assertLanguageTags } from '@lcabrera/utils/language/assert-language-tags.util';
import { getPreferredLanguage } from '@lcabrera/utils/language/get-preferred-language.util';
import { redirect } from 'react-router';

import { getLanguageFromCookie } from '#ui/utils/language/getLanguageFromCookie.util';

type CreateLanguageRedirectLoaderArgs<
  TLanguage extends string,
  TPageId extends string,
> = {
  readonly appId?: string;
  readonly paths: PagePaths<TLanguage, TPageId>;
};

type LanguageRedirectLoaderArgs = {
  readonly request: Request;
};

export const createLanguageRedirectLoader = <
  TLanguage extends string,
  TPageId extends string,
>({
  appId,
  paths,
}: CreateLanguageRedirectLoaderArgs<TLanguage, TPageId>) => {
  const { defaultLanguage, languages } = paths;

  assertLanguageTags([...languages, defaultLanguage]);

  return ({ request }: LanguageRedirectLoaderArgs) => {
    const language =
      getLanguageFromCookie({
        appId,
        cookieHeader: request.headers.get('Cookie') ?? undefined,
        languages,
      }) ??
      getPreferredLanguage({
        acceptLanguage: request.headers.get('Accept-Language'),
        languages,
      }) ??
      defaultLanguage;

    return redirect(`/${language}`, {
      headers: {
        'Cache-Control': 'no-store',
        Vary: 'Accept-Language, Cookie',
      },
    });
  };
};
