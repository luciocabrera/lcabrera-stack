import type { Translations } from '#ui/contexts/TranslationsContext';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

const mark = (text: unknown): unknown => {
  if (typeof text === 'string') return `«${text}»`;

  if (typeof text === 'function') {
    return (...args: readonly unknown[]) =>
      mark(Reflect.apply(text, undefined, args));
  }

  return typeof text === 'object' && text !== null && !('$$typeof' in text)
    ? Object.fromEntries(
        Object.entries(text).map(([key, value]) => [key, mark(value)]),
      )
    : text;
};

export const markTranslations = () =>
  mark(DEFAULT_TRANSLATIONS) as Translations;
