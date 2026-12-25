import type {
  AgendaEvent,
  AgendaOpenRange,
} from '#ui/components/Agenda/Agenda.types';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';

import { placeAgendaInterval } from './placeAgendaInterval.util';

type GetAgendaWindowArgs = {
  readonly dates: readonly string[];
  readonly endHour: number | undefined;
  readonly events: readonly AgendaEvent[];
  readonly openRanges: readonly AgendaOpenRange[];
  readonly startHour: number | undefined;
  readonly timeZone: string;
};

const WHOLE_DAY = { end: AGENDA.minutesPerDay, start: 0 };

export const getAgendaWindow = ({
  dates,
  endHour,
  events,
  openRanges,
  startHour,
  timeZone,
}: GetAgendaWindowArgs) => {
  const placed = dates.flatMap((date) =>
    [...events, ...openRanges]
      .map((interval) =>
        placeAgendaInterval({
          date,
          end: interval.end,
          start: interval.start,
          timeZone,
          window: WHOLE_DAY,
        }),
      )
      .filter((placement) => placement !== undefined),
  );
  const hasPlaced = placed.length > 0;
  const firstHour = hasPlaced
    ? Math.floor(
        Math.min(...placed.map((interval) => interval.start)) /
          AGENDA.minutesPerHour,
      )
    : AGENDA.defaultStartHour;
  const lastHour = hasPlaced
    ? Math.ceil(
        Math.max(...placed.map((interval) => interval.end)) /
          AGENDA.minutesPerHour,
      )
    : AGENDA.defaultEndHour;
  const start = (startHour ?? firstHour) * AGENDA.minutesPerHour;
  const end = Math.min(
    (endHour ?? lastHour) * AGENDA.minutesPerHour,
    AGENDA.minutesPerDay,
  );

  return {
    end: end > start ? end : start + AGENDA.minutesPerHour,
    start,
  };
};
