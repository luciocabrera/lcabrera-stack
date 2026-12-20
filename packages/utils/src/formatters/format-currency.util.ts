import type { CurrencyFormatOptions } from './formatters.types';

import { DEFAULT_CURRENCY } from './formatters.constants';
import { getNumberFormatter } from './get-number-formatter.util';

const MINUS_BEFORE_SYMBOL = /^-([^\p{Nd}]+)(?=\d)/u;
const TIGHT_SYMBOL = /^[^\p{Nd}-]*[^\p{Nd}\p{Cf}\p{Sm}\s-](?=[-\d])/u;

type FormatCurrencyArgs = CurrencyFormatOptions & {
  readonly value: number;
};

export const formatCurrency = ({
  currency: currencyCode,
  locale,
  value,
}: FormatCurrencyArgs) => {
  const currency = currencyCode ?? DEFAULT_CURRENCY;

  try {
    return getNumberFormatter({
      locale,
      options: { currency, style: 'currency' },
    })
      .format(value)
      .replace(MINUS_BEFORE_SYMBOL, '$1-')
      .replace(TIGHT_SYMBOL, '$& ');
  } catch {
    return `${currency} ${String(value)}`;
  }
};
