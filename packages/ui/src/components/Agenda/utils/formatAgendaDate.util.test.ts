import { describe, expect, it } from 'vite-plus/test';

import { AGENDA_FORMATS } from '#ui/components/Agenda/Agenda.constants';

import { formatAgendaDate } from './formatAgendaDate.util';

describe('formatAgendaDate', () => {
  it.each([
    { expected: 'Mon 7 Dec', locale: 'en-GB' },
    { expected: 'lun, 7 dic', locale: 'es-ES' },
  ])(
    'writes a day in $locale whatever the runtime zone',
    ({ expected, locale }) => {
      expect(
        formatAgendaDate({
          date: '2026-12-07',
          locale,
          options: AGENDA_FORMATS.dayHeader,
        }),
      ).toBe(expected);
    },
  );
});
