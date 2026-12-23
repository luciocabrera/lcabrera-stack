import { parseAcceptLanguage } from './parse-accept-language.util';

type GetPreferredLanguageArgs<TLanguage extends string> = {
  readonly acceptLanguage: null | string | undefined;
  readonly languages: readonly TLanguage[];
};

export const getPreferredLanguage = <const TLanguage extends string>({
  acceptLanguage,
  languages,
}: GetPreferredLanguageArgs<TLanguage>) => {
  if (!acceptLanguage) {
    return;
  }

  const findLanguage = (tag: string) =>
    languages.find((language) => language.toLowerCase() === tag);

  return parseAcceptLanguage(acceptLanguage)
    .map(
      ({ tag }) => findLanguage(tag) ?? findLanguage(tag.replace(/-.*/u, '')),
    )
    .find((language) => language !== undefined);
};
