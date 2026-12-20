import type { NumberFormatOptions } from './formatters.types';

import { getNumberFormatter } from './get-number-formatter.util';

type FormatNumberArgs = NumberFormatOptions & {
  readonly value: number;
};

export const formatNumber = ({
  locale,
  maximumFractionDigits,
  minimumFractionDigits,
  value,
}: FormatNumberArgs) => {
  try {
    return getNumberFormatter({
      locale,
      options: { maximumFractionDigits, minimumFractionDigits },
    }).format(value);
  } catch {
    return String(value);
  }
};
