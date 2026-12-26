import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

import { parsePlainDate } from './parsePlainDate.util';
import { toPlainSpaces } from './toPlainSpaces.util';

type FormatAgendaRangeArgs = {
  readonly end: string;
  readonly locale: string;
  readonly options: Intl.DateTimeFormatOptions;
  readonly start: string;
};

export const formatAgendaRange = ({
  end,
  locale,
  options,
  start,
}: FormatAgendaRangeArgs) =>
  toPlainSpaces(
    getDateTimeFormatter({
      locale,
      options: { ...options, timeZone: 'UTC' },
    }).formatRange(parsePlainDate(start), parsePlainDate(end)),
  );
