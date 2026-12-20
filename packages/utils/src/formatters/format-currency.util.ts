import type { CurrencyFormatOptions } from './formatters.types';

import { DEFAULT_CURRENCY } from './formatters.constants';
import { getDefaultLocale } from './get-default-locale.util';
import { getNumberFormatter } from './get-number-formatter.util';
import { resolveLocale } from './resolve-locale.util';

const MINUS_BEFORE_SYMBOL = /^-([^\p{Nd}]+)(?=\d)/u;
const ANY_PREFIX = /^([^\d-]+)([-\d])/;
const TIGHT_SYMBOL = /^([^\p{Nd}-]*[^\p{Nd}\p{Cf}\p{Sm}\s-])([-\d])/u;

type FormatCurrencyArgs = CurrencyFormatOptions & {
  readonly value: number;
};

export const formatCurrency = ({
  currency: currencyCode,
  locale,
  value,
}: FormatCurrencyArgs) => {
  const resolvedLocale = resolveLocale({ locale });
  const currency = currencyCode ?? DEFAULT_CURRENCY;
  const gap = resolvedLocale === getDefaultLocale() ? ANY_PREFIX : TIGHT_SYMBOL;

  try {
    return getNumberFormatter({
      locale: resolvedLocale,
      options: { currency, style: 'currency' },
    })
      .format(value)
      .replace(MINUS_BEFORE_SYMBOL, '$1-')
      .replace(gap, '$1 $2');
  } catch {
    return `${currency} ${String(value)}`;
  }
};
