import { describe, expect, it } from 'vite-plus/test';

import { toZonedCalendarDay } from './to-zoned-calendar-day.util.ts';

describe('toZonedCalendarDay', () => {
  it.each(
    (
      [
        ['2026-12-25T23:30:00Z', 'Europe/Madrid', 2026, 12, 26],
        ['2026-01-01T04:59:00Z', 'America/New_York', 2025, 12, 31],
      ] as const
    ).map(([value, timeZone, year, month, day]) => ({
      expected: { day, month, year },
      timeZone,
      value,
    })),
  )(
    'reads $value as the day it is in $timeZone',
    ({ expected, timeZone, value }) => {
      expect(
        toZonedCalendarDay({ timeZone, value: new Date(value) }),
      ).toStrictEqual(expected);
    },
  );
});
