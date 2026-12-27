import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';
import { toSameDateText } from '@lcabrera/utils/formatters/to-same-date-text.util';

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
  toSameDateText({
    locale,
    parts: getDateTimeFormatter({
      locale,
      options: { ...options, timeZone: 'UTC' },
    }).formatToParts(parsePlainDate(date)),
  });
