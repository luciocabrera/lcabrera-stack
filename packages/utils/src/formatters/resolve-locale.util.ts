import { getDefaultLocale } from './get-default-locale.util';
import { isSupportedLocale } from './is-supported-locale.util';

type ResolveLocaleArgs = {
  readonly fallback?: string;
  readonly locale?: string;
};

export const resolveLocale = ({ fallback, locale }: ResolveLocaleArgs) =>
  [locale, fallback].find((candidate) => isSupportedLocale(candidate)) ??
  getDefaultLocale();
