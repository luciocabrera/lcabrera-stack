import { describe, expect, it } from 'vite-plus/test';

import { addPlainDays } from './addPlainDays.util';

describe('addPlainDays', () => {
  it.each([
    { date: '2026-12-07', days: 1, expected: '2026-12-08' },
    { date: '2026-12-31', days: 1, expected: '2027-01-01' },
    { date: '2026-03-01', days: -1, expected: '2026-02-28' },
    { date: '2026-03-29', days: 7, expected: '2026-04-05' },
    { date: '2026-12-07', days: 0, expected: '2026-12-07' },
  ])('moves $date by $days days to $expected', ({ date, days, expected }) => {
    expect(addPlainDays({ date, days })).toBe(expected);
  });
});
