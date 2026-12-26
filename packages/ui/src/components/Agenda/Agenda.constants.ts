import type { StatusBadgeTone } from '#ui/components/StatusBadge/StatusBadge.types';

import type { AgendaView } from './Agenda.types';

export const AGENDA = {
  defaultEndHour: 18,
  defaultSlotMinutes: 15,
  defaultStartHour: 8,
  defaultWeekStartsOn: 1,
  minutesPerDay: 1440,
  minutesPerHour: 60,
  pageTargets: 4,
  targetAttribute: 'data-agenda-target',
  targetSelector: '[data-agenda-target]',
} as const;

export const AGENDA_CORNERS: ReadonlyMap<string, number> = new Map([
  ['End', -1],
  ['Home', 0],
]);

export const AGENDA_DEFAULT_TONE = 'info' satisfies StatusBadgeTone;

export const AGENDA_FORMATS = {
  dayHeader: { day: 'numeric', month: 'short', weekday: 'short' },
  dayName: { day: 'numeric', month: 'long', weekday: 'long' },
  dayTitle: { day: 'numeric', month: 'long', weekday: 'long', year: 'numeric' },
  time: { hour: 'numeric', minute: '2-digit' },
  weekTitle: { day: 'numeric', month: 'long', year: 'numeric' },
} as const satisfies Readonly<Record<string, Intl.DateTimeFormatOptions>>;

export const AGENDA_ROW_STEPS: ReadonlyMap<string, number> = new Map([
  ['ArrowLeft', -1],
  ['ArrowRight', 1],
]);

export const AGENDA_VIEW_DAYS = {
  day: 1,
  week: 7,
} as const satisfies Readonly<Record<AgendaView, number>>;

export const MS_PER_DAY = 86_400_000;

export const MS_PER_MINUTE = 60_000;
