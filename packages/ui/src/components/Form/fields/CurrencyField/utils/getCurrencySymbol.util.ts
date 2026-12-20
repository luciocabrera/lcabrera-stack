import { DEFAULT_CURRENCY } from '@lcabrera/utils/formatters/formatters.constants';
import { getNumberFormatter } from '@lcabrera/utils/formatters/get-number-formatter.util';

type GetCurrencySymbolArgs = {
  readonly currency?: string;
  readonly locale: string;
};

export const getCurrencySymbol = ({
  currency = DEFAULT_CURRENCY,
  locale,
}: GetCurrencySymbolArgs) => {
  try {
    return getNumberFormatter({
      locale,
      options: { currency, style: 'currency' },
    })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value;
  } catch {
    return currency;
  }
};
