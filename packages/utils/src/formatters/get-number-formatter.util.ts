import { memoizeByKey } from './memoize-by-key.util';
import { resolveLocale } from './resolve-locale.util';

type GetNumberFormatterArgs = {
  readonly locale?: string;
  readonly options?: Intl.NumberFormatOptions;
};

const readFormatter = memoizeByKey({
  create: ({ locale, options }: GetNumberFormatterArgs) =>
    new Intl.NumberFormat(locale, options),
  toKey: JSON.stringify,
});

export const getNumberFormatter = ({
  locale,
  options,
}: GetNumberFormatterArgs) =>
  readFormatter({ locale: resolveLocale({ locale }), options });
