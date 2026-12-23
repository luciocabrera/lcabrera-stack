import type { PagePaths, PagePathTable } from './language.types';

import { assertLanguageTags } from './assert-language-tags.util';

type DefinePagePathsArgs<TLanguage extends string, TPageId extends string> = {
  readonly collections: readonly NoInfer<TPageId>[];
  readonly defaultLanguage: NoInfer<TLanguage>;
  readonly languages: readonly TLanguage[];
  readonly pages: PagePathTable<TLanguage, TPageId>;
};

export const definePagePaths = <
  TLanguage extends string,
  TPageId extends string,
>(
  args: DefinePagePathsArgs<TLanguage, TPageId>,
) => {
  assertLanguageTags([...args.languages, args.defaultLanguage]);

  for (const language of args.languages) {
    const misplaced = Object.values<string>(args.pages[language]).find(
      (path) => path.split('/', 2)[1] !== language,
    );

    if (misplaced !== undefined) {
      throw new Error(
        `The ${language} path ${misplaced} is not under /${language}`,
      );
    }

    const slashed = Object.values<string>(args.pages[language]).find((path) =>
      path.endsWith('/'),
    );

    if (slashed !== undefined) {
      throw new Error(`The ${language} path ${slashed} ends with /`);
    }
  }

  const paths: PagePaths<TLanguage, TPageId> = args;

  return paths;
};
