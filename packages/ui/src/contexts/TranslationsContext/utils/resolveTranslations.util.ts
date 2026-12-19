import type {
  TranslationOverrides,
  Translations,
} from '../TranslationsContext.types';

import { DEFAULT_TRANSLATIONS } from '../TranslationsContext.constants';

const withoutUndefined = (texts: object = {}) =>
  Object.fromEntries(
    Object.entries(texts).filter(([, text]) => text !== undefined),
  );

export const resolveTranslations = (overrides: TranslationOverrides = {}) =>
  Object.fromEntries(
    Object.entries(DEFAULT_TRANSLATIONS).map(([section, defaults]) => [
      section,
      {
        ...defaults,
        ...withoutUndefined(overrides[section as keyof Translations]),
      },
    ]),
  ) as Translations;
