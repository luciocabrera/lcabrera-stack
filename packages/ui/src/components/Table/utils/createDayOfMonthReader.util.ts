import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

export const createDayOfMonthReader = (
  timeZone?: string,
): ((date: Date) => number) => {
  if (timeZone === undefined) return (date: Date) => date.getDate();

  try {
    const formatter = getDateTimeFormatter({
      options: { day: 'numeric', timeZone },
    });

    return (date: Date) => Number(formatter.format(date));
  } catch {
    return createDayOfMonthReader('UTC');
  }
};
