import { use } from 'react';

import { LanguageContext } from '#ui/contexts/LanguageContext';
import { resolveAppLocale } from '#ui/utils/language/resolveAppLocale.util';

export const useConfiguredLocale = () => resolveAppLocale(use(LanguageContext));
