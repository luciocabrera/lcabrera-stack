import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

import { AGENDA_FORMATS } from '#ui/components/Agenda/Agenda.constants';

type FormatAgendaTimesArgs = {
  readonly end: number;
  readonly locale: string;
  readonly start: number;
  readonly timeZone: string;
};

export const formatAgendaTimes = ({
  end,
  locale,
  start,
  timeZone,
}: FormatAgendaTimesArgs) =>
  getDateTimeFormatter({
    locale,
    options: { ...AGENDA_FORMATS.time, timeZone },
  }).formatRange(start, end);
