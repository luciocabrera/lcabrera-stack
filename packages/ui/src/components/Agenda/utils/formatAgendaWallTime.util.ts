import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

import {
  AGENDA_FORMATS,
  MS_PER_MINUTE,
} from '#ui/components/Agenda/Agenda.constants';

type FormatAgendaWallTimeArgs = {
  readonly locale: string;
  readonly minutes: number;
};

export const formatAgendaWallTime = ({
  locale,
  minutes,
}: FormatAgendaWallTimeArgs) =>
  getDateTimeFormatter({
    locale,
    options: { ...AGENDA_FORMATS.time, timeZone: 'UTC' },
  }).format(minutes * MS_PER_MINUTE);
