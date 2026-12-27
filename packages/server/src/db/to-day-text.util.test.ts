import { afterEach, expect, it, vi } from 'vite-plus/test';

import { toDayText } from './to-day-text.util';

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each(['America/New_York', 'UTC', 'Asia/Tokyo'])(
  'reads the day of a date column in a server in %s',
  (timeZone) => {
    vi.stubEnv('TZ', timeZone);

    expect(toDayText(new Date(2021, 0, 2))).toBe('2021-01-02');
    expect(toDayText(new Date(2021, 11, 31))).toBe('2021-12-31');
  },
);

it('writes a year with four digits', () => {
  const date = new Date(2021, 0, 2);
  date.setFullYear(987);

  expect(toDayText(date)).toBe('0987-01-02');
});

it('gives an empty text for an empty column', () => {
  expect(toDayText(JSON.parse('null') as null)).toBe('');
});
