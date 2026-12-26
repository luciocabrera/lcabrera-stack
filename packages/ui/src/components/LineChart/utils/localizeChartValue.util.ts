import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';
import { getNumberFormatter } from '@lcabrera/utils/formatters/get-number-formatter.util';

import type { ChartX } from '#ui/components/LineChart/LineChart.types';

import { getUtcTimeOptions } from './getUtcTimeOptions.util';

const MAX_FRACTION_DIGITS = 20;

type LocalizeChartValueArgs = {
  readonly locale: string;
  readonly value: ChartX;
};

export const localizeChartValue = ({ locale, value }: LocalizeChartValueArgs) =>
  value instanceof Date
    ? getDateTimeFormatter({
        locale,
        options: {
          day: 'numeric',
          month: 'short',
          timeZone: 'UTC',
          year: 'numeric',
          ...getUtcTimeOptions({ locale, value }),
        },
      }).format(value)
    : getNumberFormatter({
        locale,
        options: { maximumFractionDigits: MAX_FRACTION_DIGITS },
      }).format(value);
