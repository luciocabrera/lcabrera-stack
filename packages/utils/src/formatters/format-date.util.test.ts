import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { formatDate } from './format-date.util';

const ZONES = ['America/New_York', 'UTC', 'Asia/Tokyo'];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('formatDate', () => {
  it('formats a Date object', () => {
    const d = new Date('2024-01-15');
    const result = formatDate({ value: d });
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('formats an ISO date string', () => {
    const result = formatDate({
      locale: 'en-US',
      preset: 'short',
      value: '2024-01-15',
    });
    expect(result).toBeTruthy();
  });

  it('returns original string for invalid date string', () => {
    const result = formatDate({ value: 'not-a-date' });
    expect(result).toBe('not-a-date');
  });

  it('returns empty string for non-string invalid value', () => {
    const result = formatDate({ value: undefined });
    expect(result).toBe('');
  });

  it.each([undefined, 'UTC'])(
    'returns empty string for an invalid Date object in the zone %s',
    (timeZone) => {
      expect(formatDate({ timeZone, value: new Date('not-a-date') })).toBe('');
    },
  );

  it('formats with different presets', () => {
    const d = new Date('2024-06-15');
    const short = formatDate({ locale: 'en-US', preset: 'short', value: d });
    const full = formatDate({ locale: 'en-US', preset: 'full', value: d });
    expect(full.length).toBeGreaterThan(short.length);
  });

  it.each([
    { expected: 'Monday 28 December 2026', locale: 'en-GB' },
    { expected: 'Monday, December 28, 2026', locale: 'en-US' },
  ])(
    'writes a full date in $locale as every engine does',
    ({ expected, locale }) => {
      expect(
        formatDate({
          locale,
          preset: 'full',
          timeZone: 'UTC',
          value: '2026-12-28T12:00:00Z',
        }),
      ).toBe(expected);
    },
  );

  it('formats with numeric timestamp', () => {
    const ts = new Date('2024-01-15').getTime();
    const result = formatDate({ value: ts });
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('is date-only and unchanged when timeStyle is omitted', () => {
    expect(
      formatDate({ locale: 'en-US', preset: 'medium', value: '2024-01-15' }),
    ).toBe('Jan 15, 2024');
  });

  it('appends the time of day when timeStyle is given', () => {
    expect(
      formatDate({
        locale: 'en-US',
        preset: 'medium',
        timeStyle: 'short',
        timeZone: 'UTC',
        value: '2024-01-15T18:30:00Z',
      }),
    ).toBe('Jan 15, 2024, 6:30 PM');
  });

  it('pins the output to the requested time zone', () => {
    const value = '2024-01-15T23:30:00Z';
    const options = {
      locale: 'en-US',
      preset: 'medium',
      timeStyle: 'short',
      value,
    } as const;

    expect(formatDate({ ...options, timeZone: 'UTC' })).toBe(
      'Jan 15, 2024, 11:30 PM',
    );
    expect(formatDate({ ...options, timeZone: 'America/New_York' })).toBe(
      'Jan 15, 2024, 6:30 PM',
    );
    expect(formatDate({ ...options, timeZone: 'Asia/Tokyo' })).toBe(
      'Jan 16, 2024, 8:30 AM',
    );
  });

  it.each(
    ZONES.flatMap((runtimeZone) =>
      [undefined, ...ZONES, 'Not/AZone'].map((timeZone) => ({
        runtimeZone,
        timeZone,
      })),
    ),
  )(
    'keeps a day without a time, in a runtime in $runtimeZone and the zone $timeZone',
    ({ runtimeZone, timeZone }) => {
      vi.stubEnv('TZ', runtimeZone);

      expect(formatDate({ timeZone, value: '2026-01-01' })).toBe('Jan 1, 2026');
    },
  );

  it('writes no time after a day without one', () => {
    expect(formatDate({ timeStyle: 'short', value: '2026-01-01' })).toBe(
      'Jan 1, 2026',
    );
  });

  it('falls back to the ISO day, not a day of the runtime, when a day cannot be written', () => {
    vi.stubEnv('TZ', 'America/New_York');
    vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockImplementation(
      () => {
        throw new RangeError('refused');
      },
    );

    expect(formatDate({ value: '2026-01-01' })).toBe(
      '2026-01-01T00:00:00.000Z',
    );
    vi.restoreAllMocks();
  });

  it('falls back to the ISO instant when a requested zone is invalid', () => {
    expect(
      formatDate({ timeZone: 'Not/AZone', value: '2024-01-15T23:30:00Z' }),
    ).toBe('2024-01-15T23:30:00.000Z');
  });

  it.each([
    { expected: '21.03.2026', locale: 'de' },
    { expected: '21 mrt 2026', locale: 'nl' },
    { expected: '۱ فروردین ۱۴۰۵', locale: 'fa' },
    { expected: 'Mar 21, 2026', locale: 'es_ES' },
    { expected: 'Mar 21, 2026', locale: 'zz' },
  ])('writes $expected for $locale', ({ expected, locale }) => {
    expect(
      formatDate({ locale, timeZone: 'UTC', value: '2026-03-21T12:00:00Z' }),
    ).toBe(expected);
  });

  it('falls back to a date in the default locale, never the one of the machine', () => {
    const write = vi.spyOn(Date.prototype, 'toLocaleDateString');

    expect(
      formatDate({ timeStyle: 'none' as never, value: '2026-03-21T12:00:00Z' }),
    ).toBe('3/21/2026');
    expect(write).toHaveBeenCalledWith('en-US');
    write.mockRestore();
  });
});
