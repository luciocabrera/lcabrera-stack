import { describe, expect, it } from 'vite-plus/test';

import { formatAgendaWallTime } from './formatAgendaWallTime.util';

describe('formatAgendaWallTime', () => {
  it.each([
    { expected: '09:30', locale: 'en-GB', minutes: 570 },
    { expected: '09:00', locale: 'nl-NL', minutes: 540 },
    { expected: '9:00', locale: 'es-ES', minutes: 540 },
    { expected: '9:00 AM', locale: 'en-US', minutes: 540 },
    { expected: '21:00', locale: 'de-DE', minutes: 1260 },
  ])(
    'writes the wall time of a row in $locale',
    ({ expected, locale, minutes }) => {
      expect(formatAgendaWallTime({ locale, minutes })).toBe(expected);
    },
  );
});
