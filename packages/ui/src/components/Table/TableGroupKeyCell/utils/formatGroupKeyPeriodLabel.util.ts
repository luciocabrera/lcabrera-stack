import { getDateTimeFormatOptions } from '@lcabrera/utils/formatters/get-date-time-format-options.util';
import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';
import { getNumberFormatter } from '@lcabrera/utils/formatters/get-number-formatter.util';
import { resolveLocale } from '@lcabrera/utils/formatters/resolve-locale.util';
import { toSameDateText } from '@lcabrera/utils/formatters/to-same-date-text.util';

import type { TableGroupKeyPeriod } from '#ui/components/Table/TableGroupKeyCell/TableGroupKeyCell.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { parseGroupKeyPeriod } from './parseGroupKeyPeriod.util';

type FormatGroupKeyPeriodLabelArgs = TableGroupKeyPeriod & {
  readonly key: string;
  readonly quarter: Translations['grouping']['periodQuarter'];
};

const DAY_PRESET = 'full';
const MONTHS_PER_QUARTER = 3;

export const formatGroupKeyPeriodLabel = ({
  format,
  key,
  locale: tableLocale,
  period,
  quarter,
}: FormatGroupKeyPeriodLabelArgs) => {
  const date = parseGroupKeyPeriod({ key, period });

  if (date === undefined) return key;

  const locale = resolveLocale({
    fallback: tableLocale,
    locale: format?.locale,
  });
  const formatCalendar = (options: Intl.DateTimeFormatOptions) =>
    toSameDateText({
      locale,
      parts: getDateTimeFormatter({
        locale,
        options: { ...options, timeZone: 'UTC' },
      }).formatToParts(date),
    });

  switch (period) {
    case 'day': {
      return formatCalendar(
        getDateTimeFormatOptions(format?.preset ?? DAY_PRESET),
      );
    }
    case 'month': {
      return formatCalendar({ month: 'long', year: 'numeric' });
    }
    case 'quarter': {
      const number = Math.floor(date.getUTCMonth() / MONTHS_PER_QUARTER) + 1;

      return quarter({
        quarter: getNumberFormatter({ locale }).format(number),
        year: formatCalendar({ year: 'numeric' }),
      });
    }
    case 'year': {
      return formatCalendar({ year: 'numeric' });
    }
  }
};
