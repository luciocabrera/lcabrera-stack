import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';
import { toSameDateText } from '@lcabrera/utils/formatters/to-same-date-text.util';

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
}: FormatAgendaRangeArgs) => {
  const formatter = getDateTimeFormatter({
    locale,
    options: { ...options, timeZone: 'UTC' },
  });
  const text = formatter.formatRange(
    parsePlainDate(start),
    parsePlainDate(end),
  );

  return toSameDateText({ locale, text: toPlainSpaces(text) });
};
