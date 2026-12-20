import { describe, expect, it } from 'vite-plus/test';

import { getDateTimeFormatter } from './get-date-time-formatter.util';

const SPRING_DAY = new Date('2026-03-21T12:00:00Z');
const options = { dateStyle: 'medium', timeZone: 'UTC' } as const;

describe('getDateTimeFormatter', () => {
  it('reuses the formatter of the same locale and options', () => {
    expect(getDateTimeFormatter({ locale: 'es', options })).toBe(
      getDateTimeFormatter({ locale: 'es', options: { ...options } }),
    );
  });

  it('keeps locales and options apart', () => {
    expect([
      getDateTimeFormatter({ locale: 'de', options }).format(SPRING_DAY),
      getDateTimeFormatter({ locale: 'es', options }).format(SPRING_DAY),
      getDateTimeFormatter({
        locale: 'es',
        options: { ...options, dateStyle: 'short' },
      }).format(SPRING_DAY),
    ]).toStrictEqual(['21.03.2026', '21 mar 2026', '21/3/26']);
  });

  it('falls back to the default locale', () => {
    expect(getDateTimeFormatter({ locale: 'es_ES' })).toBe(
      getDateTimeFormatter({}),
    );
    expect(
      getDateTimeFormatter({ locale: 'zz' }).resolvedOptions().locale,
    ).toBe('en-US');
  });
});
