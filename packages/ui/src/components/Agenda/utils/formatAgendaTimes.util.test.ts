import { describe, expect, it } from 'vite-plus/test';

import { formatAgendaTimes } from './formatAgendaTimes.util';

describe('formatAgendaTimes', () => {
  it.each([
    { expected: '09:00–09:20', timeZone: 'Europe/Amsterdam' },
    { expected: '17:00–17:20', timeZone: 'Asia/Tokyo' },
  ])('writes the times of a range in $timeZone', ({ expected, timeZone }) => {
    expect(
      formatAgendaTimes({
        end: Date.parse('2026-12-07T08:20:00Z'),
        locale: 'en-GB',
        start: Date.parse('2026-12-07T08:00:00Z'),
        timeZone,
      }),
    ).toBe(expected);
  });
});
