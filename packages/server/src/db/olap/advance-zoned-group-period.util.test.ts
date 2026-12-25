import { describe, expect, it } from 'vite-plus/test';

import type { GroupKeyPeriod } from '../group-query-builder/group-query-builder.types.ts';

import { advanceZonedGroupPeriod } from './advance-zoned-group-period.util.ts';

describe('advanceZonedGroupPeriod', () => {
  it.each<{
    readonly end: string;
    readonly label: string;
    readonly period: GroupKeyPeriod;
    readonly start: string;
  }>([
    {
      end: '2026-12-27 00:00:00 Europe/Madrid',
      label: 'a day that starts the evening before in UTC',
      period: 'day',
      start: '2026-12-25T23:00:00Z',
    },
    {
      end: '2026-03-30 00:00:00 Europe/Madrid',
      label: 'a day that is an hour short',
      period: 'day',
      start: '2026-03-28T23:00:00Z',
    },
    {
      end: '2026-10-26 00:00:00 Europe/Madrid',
      label: 'a day that is an hour long',
      period: 'day',
      start: '2026-10-24T22:00:00Z',
    },
    {
      end: '2027-01-01 00:00:00 Europe/Madrid',
      label: 'a month that ends a year',
      period: 'month',
      start: '2026-11-30T23:00:00Z',
    },
    {
      end: '2026-04-01 00:00:00 Europe/Madrid',
      label: 'a quarter',
      period: 'quarter',
      start: '2025-12-31T23:00:00Z',
    },
    {
      end: '2027-01-01 00:00:00 Pacific/Kiritimati',
      label: 'a year that starts the day before in UTC',
      period: 'year',
      start: '2025-12-31T10:00:00Z',
    },
    {
      end: '2024-03-01 00:00:00 America/New_York',
      label: 'a leap day',
      period: 'day',
      start: '2024-02-29T05:00:00Z',
    },
  ])(
    'ends $label at the next midnight in the zone',
    ({ end, period, start }) => {
      const timeZone = end.split(' ').at(-1) ?? '';

      expect(
        advanceZonedGroupPeriod({ period, start: new Date(start), timeZone }),
      ).toBe(end);
    },
  );
});
