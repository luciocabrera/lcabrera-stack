import type {
  AgendaBlock,
  AgendaColumn,
  AgendaInterval,
  AgendaOpenRange,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { MS_PER_MINUTE } from '#ui/components/Agenda/Agenda.constants';

import { formatAgendaTimes } from './formatAgendaTimes.util';
import { getAgendaCellState } from './getAgendaCellState.util';
import { getZonedWallTime } from './getZonedWallTime.util';
import { parsePlainDate } from './parsePlainDate.util';
import { placeAgendaInterval } from './placeAgendaInterval.util';
import { toAgendaClock } from './toAgendaClock.util';
import { toZonedInstant } from './toZonedInstant.util';

type GetAgendaSlotCellsArgs = {
  readonly blocks: readonly AgendaBlock[];
  readonly column: AgendaColumn;
  readonly isSelectable: boolean;
  readonly locale: string;
  readonly openRanges: readonly AgendaOpenRange[] | undefined;
  readonly rowStarts: readonly number[];
  readonly slotMinutes: number;
  readonly texts: Translations['agenda'];
  readonly timeZone: string;
  readonly window: AgendaInterval;
};

export const getAgendaSlotCells = ({
  blocks,
  column,
  isSelectable,
  locale,
  openRanges,
  rowStarts,
  slotMinutes,
  texts,
  timeZone,
  window,
}: GetAgendaSlotCellsArgs) => {
  const dayStart = parsePlainDate(column.date);
  const open = openRanges
    ?.filter(({ resourceId }) => resourceId === column.resource.id)
    .map(({ end, start }) =>
      placeAgendaInterval({ date: column.date, end, start, timeZone, window }),
    )
    .filter((interval) => interval !== undefined);

  return rowStarts.map((start, row) => {
    const end = start + slotMinutes;
    const wallTime = dayStart + start * MS_PER_MINUTE;
    const startInstant = toZonedInstant({ timeZone, wallTime });
    const endInstant = toZonedInstant({
      timeZone,
      wallTime: wallTime + slotMinutes * MS_PER_MINUTE,
    });
    const hasWallTime =
      getZonedWallTime({ instant: startInstant, timeZone }) === wallTime;
    const isOpen =
      open === undefined ||
      open.some((range) => range.start <= start && range.end >= end);
    const isBusy = blocks.some(
      (block) => block.start < end && block.end > start,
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
                  end: endInstant,
                  locale,
                  start: startInstant,
                  timeZone,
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
