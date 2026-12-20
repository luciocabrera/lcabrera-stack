import { use } from 'react';

import { LanguageContext } from '#ui/contexts/LanguageContext';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TranslationsProviderProps } from './TranslationsContext.types';

import { TranslationsContext } from './TranslationsContext.context';
import { resolveTranslations } from './utils/resolveTranslations.util';

export const TranslationsProvider = ({
  children,
  locale,
  translations,
}: TranslationsProviderProps) => {
  const base = useTranslations();
  const language = use(LanguageContext);

  return (
    <LanguageContext
      value={locale === undefined ? language : { ...language, locale }}
    >
      <TranslationsContext
        value={resolveTranslations({ base, overrides: translations })}
      >
        {children}
      </TranslationsContext>
    </LanguageContext>
  );
};
