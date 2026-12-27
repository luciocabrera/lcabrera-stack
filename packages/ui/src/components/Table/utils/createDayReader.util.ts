import { isDayWithoutTime } from '@lcabrera/utils/formatters/is-day-without-time.util';
import { parseDate } from '@lcabrera/utils/formatters/parse-date.util';

import { createDayOfMonthReader } from './createDayOfMonthReader.util';

const DAY_IN_MS = 86_400_000;

export const createDayReader = (timeZone?: string) => {
  const readDayOfMonth = createDayOfMonthReader(timeZone);

  return (value: unknown) => {
    const date = parseDate(value);

    if (date === undefined || Number.isNaN(date.getTime())) return;

    const utcDay = Math.floor(date.getTime() / DAY_IN_MS);

    if (isDayWithoutTime(value)) return utcDay;

    const dayOfMonth = readDayOfMonth(date);

    if (dayOfMonth === date.getUTCDate()) return utcDay;

    const nextDate = new Date(date.getTime() + DAY_IN_MS);

    return dayOfMonth === nextDate.getUTCDate() ? utcDay + 1 : utcDay - 1;
  };
};
