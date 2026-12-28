import type {
  AgendaEvent,
  AgendaOpenRange,
  AgendaResource,
  AgendaView,
  AgendaWeekday,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { AGENDA, AGENDA_FORMATS } from '#ui/components/Agenda/Agenda.constants';

import { formatAgendaDate } from './formatAgendaDate.util';
import { formatAgendaWallTime } from './formatAgendaWallTime.util';
import { getAgendaBlocks } from './getAgendaBlocks.util';
import { getAgendaColumnKey } from './getAgendaColumnKey.util';
import { getAgendaColumnTargets } from './getAgendaColumnTargets.util';
import { getAgendaDates } from './getAgendaDates.util';
import { getAgendaEventParts } from './getAgendaEventParts.util';
import { getAgendaSlotCells } from './getAgendaSlotCells.util';
import { getAgendaWindow } from './getAgendaWindow.util';

type GetAgendaLayoutArgs = {
  readonly date: string;
  readonly endHour: number | undefined;
  readonly events: readonly AgendaEvent[];
  readonly isSelectable: boolean;
  readonly locale: string;
  readonly openRanges: readonly AgendaOpenRange[] | undefined;
  readonly resources: readonly AgendaResource[];
  readonly slotMinutes: number;
  readonly startHour: number | undefined;
  readonly texts: Translations['agenda'];
  readonly timeZone: string;
  readonly today: string | undefined;
  readonly view: AgendaView;
  readonly weekStartsOn: AgendaWeekday;
};

export const getAgendaLayout = ({
  date,
  endHour,
  events,
  isSelectable,
  locale,
  openRanges,
  resources,
  slotMinutes,
  startHour,
  texts,
  timeZone,
  today,
  view,
  weekStartsOn,
}: GetAgendaLayoutArgs) => {
  const dates = getAgendaDates({ date, view, weekStartsOn });
  const window = getAgendaWindow({
    dates,
    endHour,
    events,
    openRanges: openRanges ?? [],
    startHour,
    timeZone,
  });
  const rowStarts = Array.from(
    { length: Math.ceil((window.end - window.start) / slotMinutes) },
    (_, index) => window.start + index * slotMinutes,
  );
  const days = dates.map((day) => ({
    date: day,
    isToday: day === today,
    label: formatAgendaDate({
      date: day,
      locale,
      options: AGENDA_FORMATS.dayHeader,
    }),
    name: formatAgendaDate({
      date: day,
      locale,
      options: AGENDA_FORMATS.dayName,
    }),
  }));
  const columns = days.flatMap((day) =>
    resources.map((resource, index) => ({
      date: day.date,
      dayName: day.name,
      isDayStart: index === 0,
      isToday: day.isToday,
      key: getAgendaColumnKey({ date: day.date, resourceId: resource.id }),
      resource,
    })),
  );
  const parts = getAgendaEventParts(events);
  const placed = columns.map((column, columnIndex) => {
    const blocks = getAgendaBlocks({
      column,
      events,
      locale,
      parts,
      slotMinutes,
      texts,
      timeZone,
      window,
    });
    const cells = getAgendaSlotCells({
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
    });

    return {
      blocks,
      cells,
      targets: getAgendaColumnTargets({
        blocks,
        cells,
        columnIndex,
        slotMinutes,
      }),
    };
  });

  return {
    blocks: placed.flatMap(({ blocks }) => blocks),
    columns,
    days,
    headers: {
      days: days.map((day, index) => ({
        columnIndex: index * resources.length,
        day,
        key: `head/${day.date}`,
        span: resources.length,
      })),
      resources: columns.map((column, columnIndex) => ({
        column,
        columnIndex,
        key: `head/${column.key}`,
      })),
    },
    rows: rowStarts.map((start, index) => ({
      cells: placed
        .map(({ cells }) => cells[index])
        .filter((cell) => cell !== undefined),
      isHour: start % AGENDA.minutesPerHour === 0,
      key: String(start),
      label: formatAgendaWallTime({ locale, minutes: start }),
    })),
    targets: placed.flatMap(({ targets }) => targets),
  };
};
