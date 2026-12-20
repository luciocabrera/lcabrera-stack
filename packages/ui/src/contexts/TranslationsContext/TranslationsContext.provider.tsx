import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TranslationsProviderProps } from './TranslationsContext.types';

import { TranslationsContext } from './TranslationsContext.context';
import { resolveTranslations } from './utils/resolveTranslations.util';

export const TranslationsProvider = ({
  children,
  translations,
}: TranslationsProviderProps) => {
  const base = useTranslations();

  return (
    <TranslationsContext
      value={resolveTranslations({ base, overrides: translations })}
    >
      {children}
    </TranslationsContext>
  );
};
