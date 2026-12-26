import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

const NINE_IN_THE_MORNING = Date.UTC(1970, 0, 1, 9);

export const getHourWidth = (locale: string) =>
  getDateTimeFormatter({
    locale,
    options: { timeStyle: 'short', timeZone: 'UTC' },
  })
    .formatToParts(NINE_IN_THE_MORNING)
    .some(({ type, value }) => type === 'hour' && value.length === 2)
    ? '2-digit'
    : 'numeric';
