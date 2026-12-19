import type { TranslationsProviderProps } from './TranslationsContext.types';

import { TranslationsContext } from './TranslationsContext.context';
import { resolveTranslations } from './utils/resolveTranslations.util';

export const TranslationsProvider = ({
  children,
  translations,
}: TranslationsProviderProps) => (
  <TranslationsContext value={resolveTranslations(translations)}>
    {children}
  </TranslationsContext>
);
