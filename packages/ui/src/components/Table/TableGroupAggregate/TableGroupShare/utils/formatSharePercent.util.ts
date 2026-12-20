import { getNumberFormatter } from '@lcabrera/utils/formatters/get-number-formatter.util';

type FormatSharePercentArgs = {
  readonly locale: string;
  readonly ratio: number;
};

export const formatSharePercent = ({ locale, ratio }: FormatSharePercentArgs) =>
  getNumberFormatter({
    locale,
    options: {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
      style: 'percent',
    },
  }).format(ratio);
