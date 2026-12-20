import type {
  TranslationOverrides,
  Translations,
} from '../TranslationsContext.types';

import { DEFAULT_TRANSLATIONS } from '../TranslationsContext.constants';

type ResolveTranslationsArgs = {
  readonly base?: Translations;
  readonly overrides?: TranslationOverrides;
};

const withoutUndefined = (texts: object = {}) =>
  Object.fromEntries(
    Object.entries(texts).filter(([, text]) => text !== undefined),
  );

export const resolveTranslations = ({
  base = DEFAULT_TRANSLATIONS,
  overrides,
}: ResolveTranslationsArgs) => {
  if (overrides === undefined) return base;

  return Object.fromEntries(
    Object.entries(base).map(([section, texts]) => [
      section,
      {
        ...texts,
        ...withoutUndefined(overrides[section as keyof Translations]),
      },
    ]),
  ) as Translations;
};
