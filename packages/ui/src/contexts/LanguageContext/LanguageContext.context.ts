import { createContext } from 'react';

import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';

import type { LanguageContextValue } from './LanguageContext.types';

export const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
});

LanguageContext.displayName = 'LanguageContext';
