import type { GroupKeyPeriod } from '../group-query-builder/group-query-builder.types.ts';

import { toZonedCalendarDay } from './to-zoned-calendar-day.util.ts';

type AdvanceZonedGroupPeriodArgs = {
  readonly period: GroupKeyPeriod;
  readonly start: Date;
  readonly timeZone: string;
};

const ISO_DAY_LENGTH = 10;

const MONTHS_BY_PERIOD: Readonly<Record<GroupKeyPeriod, number>> = {
  day: 0,
  month: 1,
  quarter: 3,
  year: 12,
};

export const advanceZonedGroupPeriod = ({
  period,
  start,
  timeZone,
}: AdvanceZonedGroupPeriodArgs) => {
  const { day, month, year } = toZonedCalendarDay({ timeZone, value: start });
  const months = MONTHS_BY_PERIOD[period];
  const next = new Date(
    Date.UTC(year, month - 1 + months, months === 0 ? day + 1 : day),
  );

  return `${next.toISOString().slice(0, ISO_DAY_LENGTH)} 00:00:00 ${timeZone}`;
};
