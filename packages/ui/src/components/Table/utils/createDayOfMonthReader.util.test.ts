import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { createDayOfMonthReader } from './createDayOfMonthReader.util';

vi.mock('@lcabrera/utils/formatters/get-default-locale.util', () => ({
  getDefaultLocale: () => 'fa',
}));

const LATE_EVENING_UTC = new Date('2026-01-01T23:30:00Z');

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('createDayOfMonthReader', () => {
  it('reads the day in the zone it is given, whatever digits the default locale writes', () => {
    expect(createDayOfMonthReader('Asia/Tokyo')(LATE_EVENING_UTC)).toBe(2);
    expect(createDayOfMonthReader('America/New_York')(LATE_EVENING_UTC)).toBe(
      1,
    );
  });

  it('reads the day in the zone of the runtime when it is given none', () => {
    const readDayOfMonth = createDayOfMonthReader();

    vi.stubEnv('TZ', 'Asia/Tokyo');
    expect(readDayOfMonth(LATE_EVENING_UTC)).toBe(2);

    vi.stubEnv('TZ', 'America/New_York');
    expect(readDayOfMonth(LATE_EVENING_UTC)).toBe(1);
  });

  it('reads the UTC day when the runtime does not know the zone', () => {
    vi.stubEnv('TZ', 'Asia/Tokyo');

    expect(createDayOfMonthReader('Mars/Base')(LATE_EVENING_UTC)).toBe(1);
  });
});
