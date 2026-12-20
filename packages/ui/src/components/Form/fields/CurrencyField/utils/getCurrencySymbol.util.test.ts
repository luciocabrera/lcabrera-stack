import { describe, expect, it } from 'vite-plus/test';

import { getCurrencySymbol } from './getCurrencySymbol.util';

describe('getCurrencySymbol', () => {
  it('defaults to the USD symbol when no currency is given', () => {
    expect(getCurrencySymbol({ locale: 'en-US' })).toBe('$');
  });

  it('resolves the symbol for a known currency code', () => {
    expect(getCurrencySymbol({ currency: 'EUR', locale: 'en-US' })).toBe('€');
  });

  it('falls back to the code itself for an unknown currency', () => {
    expect(getCurrencySymbol({ currency: 'ZZZ', locale: 'en-US' })).toBe('ZZZ');
  });

  it('returns the same symbol when called repeatedly', () => {
    expect(getCurrencySymbol({ currency: 'GBP', locale: 'en-US' })).toBe('£');
    expect(getCurrencySymbol({ currency: 'GBP', locale: 'en-US' })).toBe('£');
  });

  it('keeps currencies distinct when calls are interleaved', () => {
    expect(getCurrencySymbol({ currency: 'EUR', locale: 'en-US' })).toBe('€');
    expect(getCurrencySymbol({ currency: 'JPY', locale: 'en-US' })).toBe('¥');
    expect(getCurrencySymbol({ currency: 'EUR', locale: 'en-US' })).toBe('€');
    expect(getCurrencySymbol({ locale: 'en-US' })).toBe('$');
  });

  it('keeps returning the fallback for a rejected code', () => {
    expect(getCurrencySymbol({ currency: 'ZZZ', locale: 'en-US' })).toBe('ZZZ');
    expect(getCurrencySymbol({ currency: 'ZZZ', locale: 'en-US' })).toBe('ZZZ');
  });

  it.each([
    { currency: 'USD', expected: 'US$', locale: 'es' },
    { currency: 'SEK', expected: 'kr', locale: 'sv' },
    { currency: 'SEK', expected: 'SEK', locale: 'en-US' },
  ])('writes $currency as $expected in $locale', ({ expected, ...args }) => {
    expect(getCurrencySymbol(args)).toBe(expected);
  });

  it('answers the code itself when it is not valid', () => {
    expect(getCurrencySymbol({ currency: 'nope', locale: 'es' })).toBe('nope');
  });
});
