import { memoizeByKey } from './memoize-by-key.util';
import { resolveLocale } from './resolve-locale.util';

type GetDateTimeFormatterArgs = {
  readonly locale?: string;
  readonly options?: Intl.DateTimeFormatOptions;
};

const readFormatter = memoizeByKey({
  create: ({ locale, options }: GetDateTimeFormatterArgs) =>
    new Intl.DateTimeFormat(locale, options),
  toKey: JSON.stringify,
});

export const getDateTimeFormatter = ({
  locale,
  options,
}: GetDateTimeFormatterArgs) =>
  readFormatter({ locale: resolveLocale({ locale }), options });
