import type {
  AgendaInstant,
  AgendaInterval,
} from '#ui/components/Agenda/Agenda.types';

import { MS_PER_MINUTE } from '#ui/components/Agenda/Agenda.constants';

import { getZonedWallTime } from './getZonedWallTime.util';
import { parsePlainDate } from './parsePlainDate.util';

type PlaceAgendaIntervalArgs = {
  readonly date: string;
  readonly end: AgendaInstant;
  readonly start: AgendaInstant;
  readonly timeZone: string;
  readonly window: AgendaInterval;
};

export const placeAgendaInterval = ({
  date,
  end,
  start,
  timeZone,
  window,
}: PlaceAgendaIntervalArgs) => {
  const dayStart = parsePlainDate(date);
  const startInstant = new Date(start).getTime();
  const endInstant = new Date(end).getTime();

  const isValid = Number.isFinite(startInstant) && Number.isFinite(endInstant);

  if (!isValid) return undefined;

  const toMinutes = (instant: number) =>
    (getZonedWallTime({ instant, timeZone }) - dayStart) / MS_PER_MINUTE;
  const wallStart = toMinutes(startInstant);
  const wallEnd = toMinutes(endInstant);
  const placedStart = Math.max(wallStart, window.start);
  const placedEnd = Math.min(
    wallEnd > wallStart
      ? wallEnd
      : wallStart + (endInstant - startInstant) / MS_PER_MINUTE,
    window.end,
  );

  return placedEnd > placedStart
    ? { end: placedEnd, start: placedStart }
    : undefined;
};
