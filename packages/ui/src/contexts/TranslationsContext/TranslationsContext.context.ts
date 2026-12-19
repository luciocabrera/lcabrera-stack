import { createContext } from 'react';

import type { Translations } from './TranslationsContext.types';

import { DEFAULT_TRANSLATIONS } from './TranslationsContext.constants';

export const TranslationsContext =
  createContext<Translations>(DEFAULT_TRANSLATIONS);

TranslationsContext.displayName = 'TranslationsContext';
