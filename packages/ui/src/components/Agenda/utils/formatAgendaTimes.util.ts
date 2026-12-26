import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

import { AGENDA_FORMATS } from '#ui/components/Agenda/Agenda.constants';

import { toPlainSpaces } from './toPlainSpaces.util';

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
  toPlainSpaces(
    getDateTimeFormatter({
      locale,
      options: { ...AGENDA_FORMATS.time, timeZone },
    }).formatRange(start, end),
  );
