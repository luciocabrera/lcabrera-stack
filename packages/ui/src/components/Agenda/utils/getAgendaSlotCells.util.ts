import type {
  AgendaBlock,
  AgendaColumn,
  AgendaEvent,
  AgendaOpenRange,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { MS_PER_MINUTE } from '#ui/components/Agenda/Agenda.constants';

import { formatAgendaTimes } from './formatAgendaTimes.util';
import { getAgendaCellState } from './getAgendaCellState.util';
import { getZonedWallTime } from './getZonedWallTime.util';
import { parsePlainDate } from './parsePlainDate.util';
import { toAgendaClock } from './toAgendaClock.util';
import { toZonedInstant } from './toZonedInstant.util';

type GetAgendaSlotCellsArgs = {
  readonly blocks: readonly AgendaBlock[];
  readonly column: AgendaColumn;
  readonly events: readonly AgendaEvent[];
  readonly isSelectable: boolean;
  readonly locale: string;
  readonly openRanges: readonly AgendaOpenRange[] | undefined;
  readonly rowStarts: readonly number[];
  readonly slotMinutes: number;
  readonly texts: Translations['agenda'];
  readonly timeZone: string;
};

export const getAgendaSlotCells = ({
  blocks,
  column,
  events,
  isSelectable,
  locale,
  openRanges,
  rowStarts,
  slotMinutes,
  texts,
  timeZone,
}: GetAgendaSlotCellsArgs) => {
  const dayStart = parsePlainDate(column.date);
  const toOwnInstants = (intervals: readonly AgendaOpenRange[]) =>
    intervals
      .filter(({ resourceId }) => resourceId === column.resource.id)
      .map(({ end, start }) => ({
        end: new Date(end).getTime(),
        start: new Date(start).getTime(),
      }));
  const booked = toOwnInstants(events);
  const open = openRanges === undefined ? undefined : toOwnInstants(openRanges);

  return rowStarts.map((start, row) => {
    const end = start + slotMinutes;
    const wallTime = dayStart + start * MS_PER_MINUTE;
    const startInstant = toZonedInstant({ timeZone, wallTime });
    const endInstant = startInstant + slotMinutes * MS_PER_MINUTE;
    const hasWallTime = [startInstant, endInstant - MS_PER_MINUTE].every(
      (instant) =>
        getZonedWallTime({ instant, timeZone }) - instant ===
        wallTime - startInstant,
    );
    const isOpen =
      open === undefined ||
      open.some(
        (range) => range.start <= startInstant && range.end >= endInstant,
      );
    const isBusy =
      blocks.some((block) => block.start < end && block.end > start) ||
      booked.some(
        (event) =>
          Math.max(event.start, startInstant) < Math.min(event.end, endInstant),
      );
    const state = getAgendaCellState({ hasWallTime, isBusy, isOpen });

    return {
      blocks: blocks.filter((block) => block.row === row),
      column,
      key: `${column.key}/${String(start)}`,
      slot:
        state === 'free' && isSelectable
          ? {
              name: texts.slot({
                day: column.dayName,
                resource: column.resource.label,
                times: formatAgendaTimes({
                  end: dayStart + end * MS_PER_MINUTE,
                  locale,
                  start: wallTime,
                  timeZone: 'UTC',
                }),
              }),
              slot: {
                date: column.date,
                end: new Date(endInstant),
                resource: column.resource,
                start: new Date(startInstant),
                time: toAgendaClock(start),
              },
            }
          : undefined,
      start,
      state,
    };
  });
};
