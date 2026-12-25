import type {
  AgendaColumn,
  AgendaEvent,
  AgendaInterval,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { assignAgendaLanes } from './assignAgendaLanes.util';
import { formatAgendaTimes } from './formatAgendaTimes.util';
import { placeAgendaInterval } from './placeAgendaInterval.util';

type GetAgendaBlocksArgs = {
  readonly column: AgendaColumn;
  readonly events: readonly AgendaEvent[];
  readonly locale: string;
  readonly slotMinutes: number;
  readonly texts: Translations['agenda'];
  readonly timeZone: string;
  readonly window: AgendaInterval;
};

export const getAgendaBlocks = ({
  column,
  events,
  locale,
  slotMinutes,
  texts,
  timeZone,
  window,
}: GetAgendaBlocksArgs) => {
  const placed = events
    .filter(({ resourceId }) => resourceId === column.resource.id)
    .map((event) => {
      const interval = placeAgendaInterval({
        date: column.date,
        end: event.end,
        start: event.start,
        timeZone,
        window,
      });

      return interval === undefined ? undefined : { event, interval };
    })
    .filter((entry) => entry !== undefined);
  const lanes = assignAgendaLanes(placed.map(({ interval }) => interval));

  return placed.map(({ event, interval }, index) => {
    const fromTop = (interval.start - window.start) / slotMinutes;
    const row = Math.floor(fromTop);
    const times = formatAgendaTimes({
      end: new Date(event.end).getTime(),
      locale,
      start: new Date(event.start).getTime(),
      timeZone,
    });
    const text = { label: event.label, resource: column.resource.label, times };

    return {
      ...interval,
      ...(lanes[index] ?? { lane: 0, lanes: 1 }),
      event,
      key: `${column.key}/event/${encodeURIComponent(event.id)}`,
      name: event.kind === 'timeOff' ? texts.timeOff(text) : texts.event(text),
      offset: fromTop - row,
      row,
      span: (interval.end - interval.start) / slotMinutes,
      times,
    };
  });
};
