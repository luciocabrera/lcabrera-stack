import { describe, expect, it } from 'vite-plus/test';

import { toZonedCalendarDay } from './to-zoned-calendar-day.util.ts';

describe('toZonedCalendarDay', () => {
  it.each([
    {
      expected: { day: 26, month: 12, year: 2026 },
      timeZone: 'Europe/Madrid',
      value: '2026-12-25T23:30:00Z',
    },
    {
      expected: { day: 31, month: 12, year: 2025 },
      timeZone: 'America/New_York',
      value: '2026-01-01T04:59:00Z',
    },
  ])(
    'reads $value as the day it is in $timeZone',
    ({ expected, timeZone, value }) => {
      expect(
        toZonedCalendarDay({ timeZone, value: new Date(value) }),
      ).toStrictEqual(expected);
    },
  );
});
