import { describe, expect, it } from 'vite-plus/test';

import { getHourWidth } from './getHourWidth.util';

describe('getHourWidth', () => {
  it.each([
    { expected: '2-digit', locale: 'nl-NL' },
    { expected: '2-digit', locale: 'en-GB' },
    { expected: 'numeric', locale: 'es-ES' },
    { expected: 'numeric', locale: 'en-US' },
  ])('answers $expected for $locale', ({ expected, locale }) => {
    expect(getHourWidth(locale)).toBe(expected);
  });
});
