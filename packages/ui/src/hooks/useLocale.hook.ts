import { getDefaultLocale } from '@lcabrera/utils/formatters/get-default-locale.util';

import { useConfiguredLocale } from './useConfiguredLocale.hook';

export const useLocale = () => useConfiguredLocale() ?? getDefaultLocale();
