import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

import { parsePlainDate } from './parsePlainDate.util';

type FormatAgendaDateArgs = {
  readonly date: string;
  readonly locale: string;
  readonly options: Intl.DateTimeFormatOptions;
};

export const formatAgendaDate = ({
  date,
  locale,
  options,
}: FormatAgendaDateArgs) =>
  getDateTimeFormatter({
    locale,
    options: { ...options, timeZone: 'UTC' },
  }).format(parsePlainDate(date));
