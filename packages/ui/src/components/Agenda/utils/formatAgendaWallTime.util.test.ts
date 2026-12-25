import { describe, expect, it } from 'vite-plus/test';

import { formatAgendaWallTime } from './formatAgendaWallTime.util';

describe('formatAgendaWallTime', () => {
  it.each([
    { expected: '9:30', locale: 'en-GB', minutes: 570 },
    { expected: '21:00', locale: 'de-DE', minutes: 1260 },
  ])(
    'writes the wall time of a row in $locale',
    ({ expected, locale, minutes }) => {
      expect(formatAgendaWallTime({ locale, minutes })).toBe(expected);
    },
  );
});
