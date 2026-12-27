import type { DateFormatOptions } from './formatters.types';

import { DEFAULT_DATE_PRESET } from './formatters.constants';
import { getDateTimeFormatOptions } from './get-date-time-format-options.util';
import { getDateTimeFormatter } from './get-date-time-formatter.util';
import { getDefaultLocale } from './get-default-locale.util';
import { isDayWithoutTime } from './is-day-without-time.util';
import { parseDate } from './parse-date.util';
import { toSameDateText } from './to-same-date-text.util';

type FormatDateArgs = DateFormatOptions & {
  readonly value: unknown;
};

export const formatDate = ({
  locale,
  preset: presetOption,
  timeStyle,
  timeZone,
  value,
}: FormatDateArgs) => {
  const date = parseDate(value);

  if (!date) {
    return typeof value === 'string' ? value : '';
  }

  const preset = presetOption ?? DEFAULT_DATE_PRESET;
  const zoneOptions = isDayWithoutTime(value)
    ? { timeZone: 'UTC' }
    : { timeStyle, timeZone };

  try {
    return toSameDateText({
      locale,
      parts: getDateTimeFormatter({
        locale,
        options: { ...getDateTimeFormatOptions(preset), ...zoneOptions },
      }).formatToParts(date),
    });
  } catch {
    return zoneOptions.timeZone === undefined
      ? date.toLocaleDateString(getDefaultLocale())
      : date.toISOString();
  }
};
