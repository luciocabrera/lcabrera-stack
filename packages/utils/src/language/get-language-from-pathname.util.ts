import type { PagePaths } from './language.types';

type GetLanguageFromPathnameArgs<
  TLanguage extends string,
  TPageId extends string,
> = {
  readonly pathname: string;
  readonly paths: PagePaths<TLanguage, TPageId>;
};

export const getLanguageFromPathname = <
  TLanguage extends string,
  TPageId extends string,
>({
  pathname,
  paths,
}: GetLanguageFromPathnameArgs<TLanguage, TPageId>) => {
  const [, segment] = pathname.split('/', 2);

  return (
    paths.languages.find((language) => language === segment) ??
    paths.defaultLanguage
  );
};
