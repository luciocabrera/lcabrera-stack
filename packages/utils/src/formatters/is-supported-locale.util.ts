import { memoizeByKey } from './memoize-by-key.util';

const readIsSupported = memoizeByKey({
  create: (locale: string) => {
    try {
      return Intl.NumberFormat.supportedLocalesOf(locale)[0] !== undefined;
    } catch {
      return false;
    }
  },
  toKey: String,
});

export const isSupportedLocale = (
  locale: string | undefined,
): locale is string => locale !== undefined && readIsSupported(locale);
