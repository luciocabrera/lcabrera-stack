import { isSupportedLocale } from '@lcabrera/utils/formatters/is-supported-locale.util';

import { DEFAULT_LANGUAGE } from './language.constants';

type ResolveAppLocaleArgs = {
  readonly language: string;
  readonly locale?: string;
};

export const resolveAppLocale = ({ language, locale }: ResolveAppLocaleArgs) =>
  [locale, language === DEFAULT_LANGUAGE ? undefined : language].find(
    (candidate) => isSupportedLocale(candidate),
  );
