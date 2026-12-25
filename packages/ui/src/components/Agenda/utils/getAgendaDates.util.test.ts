import { describe, expect, it } from 'vite-plus/test';

import { getAgendaDates } from './getAgendaDates.util';

describe('getAgendaDates', () => {
  it('shows the one day of a day view', () => {
    expect(
      getAgendaDates({ date: '2026-12-09', view: 'day', weekStartsOn: 1 }),
    ).toEqual(['2026-12-09']);
  });

  it.each([
    { date: '2026-12-09', first: '2026-12-07', weekStartsOn: 1 as const },
    { date: '2026-12-07', first: '2026-12-07', weekStartsOn: 1 as const },
    { date: '2026-12-06', first: '2026-11-30', weekStartsOn: 1 as const },
    { date: '2026-12-09', first: '2026-12-06', weekStartsOn: 0 as const },
    { date: '2026-12-09', first: '2026-12-05', weekStartsOn: 6 as const },
    { date: '2026-12-31', first: '2026-12-28', weekStartsOn: 1 as const },
  ])(
    'starts the week of $date on $first when it starts on day $weekStartsOn',
    ({ date, first, weekStartsOn }) => {
      const dates = getAgendaDates({ date, view: 'week', weekStartsOn });

      expect(dates).toHaveLength(7);
      expect(dates.at(0)).toBe(first);
      expect(dates).toContain(date);
    },
  );
});
