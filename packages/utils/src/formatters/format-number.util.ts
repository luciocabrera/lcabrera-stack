import type { NumberFormatOptions } from './formatters.types';

import { getNumberFormatter } from './get-number-formatter.util';

type FormatNumberArgs = NumberFormatOptions & {
  readonly value: number;
};

export const formatNumber = ({
  locale,
  maximumFractionDigits,
  minimumFractionDigits,
  useGrouping,
  value,
}: FormatNumberArgs) => {
  try {
    return getNumberFormatter({
      locale,
      options: { maximumFractionDigits, minimumFractionDigits, useGrouping },
    }).format(value);
  } catch {
    return String(value);
  }
};
