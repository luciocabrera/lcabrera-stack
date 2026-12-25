import { describe, expect, it } from 'vite-plus/test';

import type { GroupKeyPeriod } from '../group-query-builder/group-query-builder.types.ts';

import { advanceZonedGroupPeriod } from './advance-zoned-group-period.util.ts';

const MADRID = 'Europe/Madrid';

const CASES = (
  [
    ['day', '2026-12-25T23:00:00Z', MADRID, '2026-12-27'],
    ['day', '2026-03-28T23:00:00Z', MADRID, '2026-03-30'],
    ['day', '2026-10-24T22:00:00Z', MADRID, '2026-10-26'],
    ['month', '2026-11-30T23:00:00Z', MADRID, '2027-01-01'],
    ['quarter', '2025-12-31T23:00:00Z', MADRID, '2026-04-01'],
    ['year', '2025-12-31T10:00:00Z', 'Pacific/Kiritimati', '2027-01-01'],
    ['day', '2024-02-29T05:00:00Z', 'America/New_York', '2024-03-01'],
  ] as const satisfies readonly (readonly [
    GroupKeyPeriod,
    string,
    string,
    string,
  ])[]
).map(([period, start, timeZone, next]) => ({ next, period, start, timeZone }));

describe('advanceZonedGroupPeriod', () => {
  it.each(CASES)(
    'ends the $period that starts at $start in $timeZone at midnight there on $next',
    ({ next, period, start, timeZone }) => {
      expect(
        advanceZonedGroupPeriod({ period, start: new Date(start), timeZone }),
      ).toBe(`${next} 00:00:00 ${timeZone}`);
    },
  );
});
