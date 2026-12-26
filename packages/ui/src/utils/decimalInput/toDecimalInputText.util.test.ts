import { describe, expect, it } from 'vite-plus/test';

import { toDecimalInputText } from './toDecimalInputText.util';

describe('toDecimalInputText', () => {
  it.each([
    { expected: '45,5', locale: 'es', value: 45.5 },
    { expected: '45.5', locale: 'en-US', value: 45.5 },
    { expected: '-45,5', locale: 'es', value: -45.5 },
    { expected: '12345,5', locale: 'es', value: 12_345.5 },
    { expected: '45', locale: 'es', value: 45 },
    { expected: '0', locale: 'es', value: 0 },
    { expected: '12,50', locale: 'es', value: '12.50' },
    { expected: '12.50', locale: 'en-US', value: '12.50' },
  ])('writes $value in $locale as "$expected"', ({ expected, ...args }) => {
    expect(toDecimalInputText(args)).toBe(expected);
  });

  it.each([undefined, '', true])('writes %s as an empty text', (value) => {
    expect(toDecimalInputText({ locale: 'es', value })).toBe('');
  });

  it('keeps a text without a point as it is', () => {
    expect(toDecimalInputText({ locale: 'es', value: 'abc' })).toBe('abc');
  });

  it('writes the point of an exponent form with the mark of the locale', () => {
    expect(toDecimalInputText({ locale: 'es', value: 1.5e-7 })).toBe('1,5e-7');
  });

  it('keeps an exponent as it is', () => {
    expect(toDecimalInputText({ locale: 'es', value: 1e21 })).toBe('1e+21');
  });
});
