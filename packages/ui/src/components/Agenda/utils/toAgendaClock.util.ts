import { AGENDA } from '#ui/components/Agenda/Agenda.constants';

export const toAgendaClock = (minutes: number) =>
  [Math.floor(minutes / AGENDA.minutesPerHour), minutes % AGENDA.minutesPerHour]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
