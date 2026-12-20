import { describe, expect, it } from 'vite-plus/test';

import { resolveLocale } from './resolve-locale.util';

describe('resolveLocale', () => {
  it.each([
    { expected: 'es', fallback: 'nl', locale: 'es' },
    { expected: 'nl', fallback: 'nl', locale: undefined },
    { expected: 'nl', fallback: 'nl', locale: 'es_ES' },
    { expected: 'en-US', fallback: 'zz', locale: 'es_ES' },
    { expected: 'en-US', fallback: undefined, locale: undefined },
  ])(
    'answers $expected for $locale with fallback $fallback',
    ({ expected, ...args }) => {
      expect(resolveLocale(args)).toBe(expected);
    },
  );
});
