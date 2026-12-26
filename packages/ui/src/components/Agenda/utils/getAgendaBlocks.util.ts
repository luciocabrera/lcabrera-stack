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

      return interval === undefined ? undefined : { ...interval, event };
    })
    .filter((entry) => entry !== undefined);

  return assignAgendaLanes(placed).map((placement) => {
    const { end, event, start } = placement;
    const fromTop = (start - window.start) / slotMinutes;
    const row = Math.floor(fromTop);
    const times = formatAgendaTimes({
      end: new Date(event.end).getTime(),
      locale,
      start: new Date(event.start).getTime(),
      timeZone,
    });
    const text = {
      label: event.label,
      marks: (event.marks ?? []).map(({ label }) => label),
      resource: column.resource.label,
      times,
    };

    return {
      ...placement,
      key: `${column.key}/event/${encodeURIComponent(event.id)}`,
      name: event.kind === 'timeOff' ? texts.timeOff(text) : texts.event(text),
      offset: fromTop - row,
      row,
      span: (end - start) / slotMinutes,
      times,
    };
  });
};
