import type {
  AgendaView,
  AgendaWeekday,
} from '#ui/components/Agenda/Agenda.types';

import { AGENDA_VIEW_DAYS } from '#ui/components/Agenda/Agenda.constants';

import { addPlainDays } from './addPlainDays.util';
import { parsePlainDate } from './parsePlainDate.util';

type GetAgendaDatesArgs = {
  readonly date: string;
  readonly view: AgendaView;
  readonly weekStartsOn: AgendaWeekday;
};

export const getAgendaDates = ({
  date,
  view,
  weekStartsOn,
}: GetAgendaDatesArgs) => {
  const weekday = new Date(parsePlainDate(date)).getUTCDay();
  const first =
    view === 'day'
      ? date
      : addPlainDays({ date, days: -((weekday - weekStartsOn + 7) % 7) });

  return Array.from({ length: AGENDA_VIEW_DAYS[view] }, (_, days) =>
    addPlainDays({ date: first, days }),
  );
};
