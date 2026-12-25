import { describe, expect, it } from 'vite-plus/test';

import { toZonedInstant } from './toZonedInstant.util';

describe('toZonedInstant', () => {
  it.each([
    {
      case: 'an ordinary time',
      expected: '2026-12-07T08:00:00.000Z',
      timeZone: 'Europe/Amsterdam',
      wallTime: Date.UTC(2026, 11, 7, 9, 0),
    },
    {
      case: 'the first time after the clocks skip an hour',
      expected: '2026-03-29T01:00:00.000Z',
      timeZone: 'Europe/Amsterdam',
      wallTime: Date.UTC(2026, 2, 29, 3, 0),
    },
    {
      case: 'a time the clocks skip, moved forward by the skipped hour',
      expected: '2026-03-29T01:30:00.000Z',
      timeZone: 'Europe/Amsterdam',
      wallTime: Date.UTC(2026, 2, 29, 2, 30),
    },
    {
      case: 'a time the clocks repeat, at its first occurrence',
      expected: '2026-10-25T00:30:00.000Z',
      timeZone: 'Europe/Amsterdam',
      wallTime: Date.UTC(2026, 9, 25, 2, 30),
    },
    {
      case: 'a time the clocks skip in New York',
      expected: '2026-03-08T07:30:00.000Z',
      timeZone: 'America/New_York',
      wallTime: Date.UTC(2026, 2, 8, 2, 30),
    },
    {
      case: 'a time the clocks repeat in New York',
      expected: '2026-11-01T05:30:00.000Z',
      timeZone: 'America/New_York',
      wallTime: Date.UTC(2026, 10, 1, 1, 30),
    },
    {
      case: 'a time in a zone with no change',
      expected: '2026-12-07T00:00:00.000Z',
      timeZone: 'Asia/Tokyo',
      wallTime: Date.UTC(2026, 11, 7, 9, 0),
    },
  ])('finds the instant of $case', ({ expected, timeZone, wallTime }) => {
    expect(new Date(toZonedInstant({ timeZone, wallTime })).toISOString()).toBe(
      expected,
    );
  });
});
