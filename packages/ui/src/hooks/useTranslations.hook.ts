import { use } from 'react';

import { TranslationsContext } from '#ui/contexts/TranslationsContext/TranslationsContext.context';

export const useTranslations = () => use(TranslationsContext);
