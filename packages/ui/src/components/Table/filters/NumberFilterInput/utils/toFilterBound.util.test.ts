import { describe, expect, it } from 'vite-plus/test';

import { toFilterBound } from './toFilterBound.util';

describe('toFilterBound', () => {
  it.each([
    { expected: 45.5, locale: 'es-ES', text: '45,5' },
    { expected: 45.5, locale: 'en-US', text: '45.5' },
    { expected: 0, locale: 'en-US', text: '0' },
    { expected: undefined, locale: 'en-US', text: '45,5' },
    { expected: undefined, locale: 'es-ES', text: 'abc' },
    { expected: undefined, locale: 'es-ES', text: '' },
  ])('reads "$text" in $locale as $expected', ({ expected, locale, text }) => {
    expect(toFilterBound({ locale, text })).toBe(expected);
  });
});
