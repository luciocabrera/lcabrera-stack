import { describe, expect, it } from 'vite-plus/test';

import { resolveAppLocale } from './resolveAppLocale.util';

describe('resolveAppLocale', () => {
  it.each([
    { expected: 'es', language: 'es', locale: undefined },
    { expected: 'en-GB', language: 'en', locale: 'en-GB' },
    { expected: 'es-MX', language: 'es', locale: 'es-MX' },
    { expected: 'es', language: 'es', locale: 'es_MX' },
    { expected: undefined, language: 'en', locale: undefined },
    { expected: undefined, language: 'zz', locale: 'not a locale' },
    { expected: 'en', language: 'en', locale: 'en' },
  ])(
    'answers $expected for language $language and locale $locale',
    ({ expected, ...args }) => {
      expect(resolveAppLocale(args)).toBe(expected);
    },
  );
});
