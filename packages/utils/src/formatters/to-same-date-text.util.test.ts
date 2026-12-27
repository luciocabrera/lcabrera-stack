import { describe, expect, it } from 'vite-plus/test';

import { toSameDateText } from './to-same-date-text.util';

describe('toSameDateText', () => {
  it.each(['Monday, 28 December 2026', 'Monday 28 December 2026'])(
    'gives "%s" one spelling in en-GB',
    (text) => {
      expect(toSameDateText({ locale: 'en-GB', text })).toBe(
        'Monday 28 December 2026',
      );
    },
  );

  it.each(['Mon, 28 Dec', 'Mon 28 Dec'])(
    'gives "%s" one spelling in en-GB',
    (text) => {
      expect(toSameDateText({ locale: 'en-GB', text })).toBe('Mon 28 Dec');
    },
  );

  it.each([undefined, 'not_a_locale'])(
    'uses the default locale for %s, as the formatter does',
    (locale) => {
      expect(toSameDateText({ locale, text: 'Mon, 28 Dec' })).toBe(
        'Mon 28 Dec',
      );
    },
  );

  it.each([
    { locale: 'en-US', text: 'Monday, December 28, 2026' },
    { locale: 'es-ES', text: 'lunes, 28 de diciembre de 2026' },
    { locale: 'en-GB', text: '28 December 2026, 10:05' },
    { locale: 'en-GB', text: 'Q4, 28' },
    { locale: 'en-GB', text: '28 December, 10:05' },
  ])('leaves "$text" as it is in $locale', ({ locale, text }) => {
    expect(toSameDateText({ locale, text })).toBe(text);
  });
});
