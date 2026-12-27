import { describe, expect, it } from 'vite-plus/test';

import { AGENDA_FORMATS } from '#ui/components/Agenda/Agenda.constants';

import { formatAgendaRange } from './formatAgendaRange.util';

describe('formatAgendaRange', () => {
  it.each([
    {
      end: '2026-12-13',
      expected: '7–13 December 2026',
      options: AGENDA_FORMATS.weekTitle,
    },
    {
      end: '2027-01-03',
      expected: '7 December 2026 – 3 January 2027',
      options: AGENDA_FORMATS.weekTitle,
    },
    {
      end: '2026-12-07',
      expected: 'Monday 7 December 2026',
      options: AGENDA_FORMATS.dayTitle,
    },
  ])(
    'writes the days up to $end as $expected',
    ({ end, expected, options }) => {
      expect(
        formatAgendaRange({
          end,
          locale: 'en-GB',
          options,
          start: '2026-12-07',
        }),
      ).toBe(expected);
    },
  );
});
