import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

import { readUtcDayOfMonth } from './readUtcDayOfMonth.util';

export const createDayOfMonthReader = (timeZone?: string) => {
  if (timeZone === undefined) return (date: Date) => date.getDate();

  try {
    const formatter = getDateTimeFormatter({
      locale: 'en-US',
      options: { day: 'numeric', timeZone },
    });

    return (date: Date) => Number(formatter.format(date));
  } catch {
    return readUtcDayOfMonth;
  }
};
