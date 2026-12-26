import { describe, expect, it } from 'vite-plus/test';

import { localizeChartValue } from './localizeChartValue.util';

const MIDNIGHT = new Date('2026-03-21T00:00:00Z');
const MORNING = new Date('2026-03-21T09:05:00Z');
const AFTERNOON = new Date('2026-03-21T14:30:00Z');

describe('localizeChartValue', () => {
  it.each([
    { expected: '1234,5', locale: 'es', value: 1234.5 },
    { expected: '12.345,6789', locale: 'nl', value: 12_345.6789 },
    { expected: '0,00012', locale: 'de', value: 0.00012 },
    { expected: '21 mar 2026', locale: 'es', value: MIDNIGHT },
    { expected: '21. März 2026', locale: 'de', value: MIDNIGHT },
    { expected: '۱ فروردین ۱۴۰۵', locale: 'fa', value: MIDNIGHT },
    { expected: '21 mar 2026, 14:30', locale: 'es', value: AFTERNOON },
    { expected: '21 mrt 2026, 09:05', locale: 'nl', value: MORNING },
    { expected: '21. März 2026, 09:05', locale: 'de', value: MORNING },
    { expected: '21 mar 2026, 9:05', locale: 'es', value: MORNING },
    { expected: 'Mar 21, 2026, 9:05 AM', locale: 'en-US', value: MORNING },
  ])('writes $expected in $locale', ({ expected, locale, value }) => {
    expect(localizeChartValue({ locale, value })).toBe(expected);
  });
});
