import { describe, expect, it } from 'vite-plus/test';

import { formatCurrency } from './format-currency.util';

const NO_BREAK_SPACE = '\u{A0}';
const RIGHT_TO_LEFT_MARK = '\u{200F}';
const LEFT_TO_RIGHT_MARK = '\u{200E}';

describe('formatCurrency', () => {
  it('formats USD by default', () => {
    const result = formatCurrency({ value: 1234.56 });
    expect(result).toContain('1,234.56');
    expect(result).toContain('$');
  });

  it('formats with explicit currency code', () => {
    const result = formatCurrency({
      currency: 'EUR',
      locale: 'en-US',
      value: 100,
    });
    expect(result).toContain('100');
    expect(result).toContain('€');
  });

  it('formats negative value', () => {
    const result = formatCurrency({ locale: 'en-US', value: -50 });
    expect(result).toContain('-');
    expect(result).toContain('50');
  });

  it('formats zero', () => {
    const result = formatCurrency({ locale: 'en-US', value: 0 });
    expect(result).toContain('0');
  });

  it('adds space between symbol and number', () => {
    const result = formatCurrency({ locale: 'en-US', value: 29_032.37 });
    expect(result).toMatch(/\$\s/);
  });

  it('handles large numbers', () => {
    const result = formatCurrency({ locale: 'en-US', value: 1_000_000 });
    expect(result).toContain('1,000,000');
  });

  it.each([
    { currency: undefined, expected: '$ 1,234.50', locale: undefined },
    {
      currency: 'CHF',
      expected: `CHF${NO_BREAK_SPACE}1,234.50`,
      locale: undefined,
    },
    { currency: 'EUR', expected: `1234,50${NO_BREAK_SPACE}€`, locale: 'es' },
    { currency: 'EUR', expected: `1.234,50${NO_BREAK_SPACE}€`, locale: 'de' },
    { currency: 'EUR', expected: `€${NO_BREAK_SPACE}1.234,50`, locale: 'nl' },
    {
      currency: 'SEK',
      expected: `1${NO_BREAK_SPACE}234,50${NO_BREAK_SPACE}kr`,
      locale: 'sv',
    },
    { currency: 'JPY', expected: 'JP¥ 1,235', locale: 'en-GB' },
    {
      currency: 'EGP',
      expected: `${RIGHT_TO_LEFT_MARK}١٬٢٣٤٫٥٠${NO_BREAK_SPACE}ج.م.${RIGHT_TO_LEFT_MARK}`,
      locale: 'ar-EG',
    },
  ])(
    'writes $currency in $locale the way the locale does',
    ({ expected, ...options }) => {
      expect(formatCurrency({ ...options, value: 1234.5 })).toBe(expected);
    },
  );

  it.each([
    { currency: 'USD', expected: '$ -1,234.50', locale: undefined },
    {
      currency: 'CHF',
      expected: `CHF${NO_BREAK_SPACE}-1,234.50`,
      locale: undefined,
    },
    { currency: 'EUR', expected: `€${NO_BREAK_SPACE}-1.234,50`, locale: 'nl' },
    {
      currency: 'SEK',
      expected: `−1${NO_BREAK_SPACE}234,50${NO_BREAK_SPACE}kr`,
      locale: 'sv',
    },
    { currency: 'TRY', expected: '₺ -1.234,50', locale: 'tr' },
    {
      currency: 'USD',
      expected: `USD${NO_BREAK_SPACE}-1,234.50`,
      locale: 'es-MX',
    },
    { currency: 'BDT', expected: '-১,২৩৪.৫০৳', locale: 'bn' },
    {
      currency: 'PKR',
      expected: `${LEFT_TO_RIGHT_MARK}-Rs${NO_BREAK_SPACE}1,235`,
      locale: 'ur',
    },
  ])(
    'keeps the minus of $currency where $locale writes it',
    ({ expected, ...options }) => {
      expect(formatCurrency({ ...options, value: -1234.5 })).toBe(expected);
    },
  );

  it('falls back to the default locale when the locale is not valid', () => {
    expect(formatCurrency({ locale: 'es_ES', value: 1 })).toBe('$ 1.00');
  });

  it('writes the plain code and number when the currency is not valid', () => {
    expect(formatCurrency({ currency: 'nope', value: 1.5 })).toBe('nope 1.5');
  });
});
