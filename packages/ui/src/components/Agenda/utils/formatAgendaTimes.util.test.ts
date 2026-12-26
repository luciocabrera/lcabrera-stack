import { describe, expect, it } from 'vite-plus/test';

import { formatAgendaTimes } from './formatAgendaTimes.util';

describe('formatAgendaTimes', () => {
  it.each([
    { expected: '09:00–09:20', locale: 'en-GB', timeZone: 'Europe/Amsterdam' },
    { expected: '17:00–17:20', locale: 'en-GB', timeZone: 'Asia/Tokyo' },
    {
      expected: '9:00 – 9:20 AM',
      locale: 'en-US',
      timeZone: 'Europe/Amsterdam',
    },
  ])(
    'writes the times of a range in $timeZone for $locale',
    ({ expected, locale, timeZone }) => {
      expect(
        formatAgendaTimes({
          end: Date.parse('2026-12-07T08:20:00Z'),
          locale,
          start: Date.parse('2026-12-07T08:00:00Z'),
          timeZone,
        }),
      ).toBe(expected);
    },
  );
});
