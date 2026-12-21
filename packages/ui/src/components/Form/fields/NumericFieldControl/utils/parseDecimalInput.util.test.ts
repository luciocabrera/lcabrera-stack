import { describe, expect, it } from 'vite-plus/test';

import { parseDecimalInput } from './parseDecimalInput.util';

const MINUS_SIGN = '\u{2212}';

describe('parseDecimalInput', () => {
  it.each([
    { expected: 45.5, locale: 'es', text: '45,5' },
    { expected: 45.5, locale: 'es', text: '45,50' },
    { expected: 45.5, locale: 'en-US', text: '45.5' },
    { expected: 45.5, locale: 'fr-FR', text: '45,5' },
    { expected: 45.5, locale: 'fr-FR', text: '45.5' },
    { expected: 45, locale: 'es', text: '45' },
    { expected: 45, locale: 'es', text: '45,' },
    { expected: 0.5, locale: 'es', text: ',5' },
    { expected: -45.5, locale: 'es', text: '-45,5' },
    { expected: -45.5, locale: 'sv', text: `${MINUS_SIGN}45,5` },
    { expected: 45.5, locale: 'es', text: ' 45,5 ' },
    { expected: 0, locale: 'en-US', text: '0' },
  ])('reads "$text" in $locale as $expected', ({ expected, ...args }) => {
    expect(parseDecimalInput(args)).toBe(expected);
  });

  it.each([
    { locale: 'es', text: '45.5' },
    { locale: 'es', text: '1.234' },
    { locale: 'es', text: '1.234,5' },
    { locale: 'de-DE', text: '45.5' },
    { locale: 'en-US', text: '45,5' },
    { locale: 'en-US', text: '1,234.5' },
    { locale: 'en-US', text: 'abc' },
    { locale: 'en-US', text: '12abc' },
    { locale: 'en-US', text: '-' },
    { locale: 'en-US', text: '.' },
    { locale: 'en-US', text: '1.2.3' },
    { locale: 'en-US', text: '1e3' },
    { locale: 'en-US', text: '+5' },
    { locale: 'es', text: '4 5,5' },
  ])('refuses "$text" in $locale', (args) => {
    expect(parseDecimalInput(args)).toBeNaN();
  });

  it.each(['', ' '.repeat(3)])('reads "%s" as no value', (text) => {
    expect(parseDecimalInput({ locale: 'es', text })).toBeUndefined();
  });
});
