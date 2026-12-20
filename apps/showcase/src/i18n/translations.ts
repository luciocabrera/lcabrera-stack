import type { TranslationOverrides } from '@lcabrera/ui';

const files: Readonly<Record<string, () => Promise<TranslationOverrides>>> = {
  es: async () => {
    const { translationsEs } = await import('./translations.es');

    return translationsEs;
  },
};

const loaded = new Map<string, TranslationOverrides>();

export const loadTranslations = async (language: string) => {
  const translations = await files[language]?.();

  if (translations) loaded.set(language, translations);
};

export const getTranslations = (language: string) => loaded.get(language);
