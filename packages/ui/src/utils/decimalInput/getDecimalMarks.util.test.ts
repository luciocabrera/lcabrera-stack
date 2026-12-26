import { describe, expect, it } from 'vite-plus/test';

import { getDecimalMarks } from './getDecimalMarks.util';

describe('getDecimalMarks', () => {
  it.each([
    { expected: ['.'], locale: 'en-US' },
    { expected: [','], locale: 'es' },
    { expected: [','], locale: 'de-DE' },
    { expected: [',', '.'], locale: 'fr-FR' },
    { expected: [',', '.'], locale: 'sv' },
    { expected: ['.'], locale: 'de-CH' },
  ])(
    'reads $expected as the decimal marks of $locale',
    ({ expected, locale }) => {
      expect(getDecimalMarks({ locale })).toStrictEqual(expected);
    },
  );

  it('puts the mark of the locale first', () => {
    expect(getDecimalMarks({ locale: 'fr-FR' })[0]).toBe(',');
  });

  it('reads the marks of the default locale for a tag it does not support', () => {
    expect(getDecimalMarks({ locale: 'not a locale' })).toStrictEqual(['.']);
  });
});
