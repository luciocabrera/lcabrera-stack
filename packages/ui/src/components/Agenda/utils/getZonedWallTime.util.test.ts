import { describe, expect, it } from 'vite-plus/test';

import { getZonedWallTime } from './getZonedWallTime.util';

describe('getZonedWallTime', () => {
  it.each([
    {
      expected: Date.UTC(2026, 11, 7, 9, 0),
      instant: '2026-12-07T08:00:00Z',
      timeZone: 'Europe/Amsterdam',
    },
    {
      expected: Date.UTC(2026, 2, 29, 3, 0),
      instant: '2026-03-29T01:00:00Z',
      timeZone: 'Europe/Amsterdam',
    },
    {
      expected: Date.UTC(2026, 2, 29, 1, 59, 59, 500),
      instant: '2026-03-29T00:59:59.500Z',
      timeZone: 'Europe/Amsterdam',
    },
    {
      expected: Date.UTC(2026, 11, 7, 0, 0),
      instant: '2026-12-06T15:00:00Z',
      timeZone: 'Asia/Tokyo',
    },
    {
      expected: Date.UTC(2026, 11, 6, 23, 0),
      instant: '2026-12-07T04:00:00Z',
      timeZone: 'America/New_York',
    },
  ])(
    'reads $instant as the wall clock of $timeZone',
    ({ expected, instant, timeZone }) => {
      expect(getZonedWallTime({ instant: Date.parse(instant), timeZone })).toBe(
        expected,
      );
    },
  );

  it('refuses a zone that does not exist', () => {
    expect(() =>
      getZonedWallTime({ instant: 0, timeZone: 'Nowhere/Atlantis' }),
    ).toThrow(RangeError);
  });
});
