import type { PagePaths } from './language.types';

import { getLanguageFromPathname } from './get-language-from-pathname.util';
import { trimTrailingSlashes } from './trim-trailing-slashes.util';

type PathById = Readonly<Record<string, string>>;

type TranslatePathnameArgs<TLanguage extends string, TPageId extends string> = {
  readonly language: NoInfer<TLanguage>;
  readonly pathname: string;
  readonly paths: PagePaths<TLanguage, TPageId>;
};

export const translatePathname = <
  TLanguage extends string,
  TPageId extends string,
>({
  language,
  pathname,
  paths,
}: TranslatePathnameArgs<TLanguage, TPageId>) => {
  const source = paths.pages[getLanguageFromPathname({ pathname, paths })];
  const target = paths.pages[language];
  const sourceById: PathById = source;
  const targetById: PathById = target;
  const home = `/${language}`;
  const path = trimTrailingSlashes(pathname);
  const page = Object.keys(sourceById).find((id) => sourceById[id] === path);

  if (page !== undefined) {
    return targetById[page] ?? home;
  }

  const collection = paths.collections
    .filter((id) => path.startsWith(`${source[id]}/`))
    .toSorted((first, second) => source[second].length - source[first].length)
    .at(0);

  return collection === undefined
    ? home
    : `${target[collection]}${path.slice(source[collection].length)}`;
};
