import { describe, expect, it } from 'vite-plus/test';

import { isDayWithoutTime } from './is-day-without-time.util';

describe('isDayWithoutTime', () => {
  it.each(['2026-01-01', '2026-01', '2026'])('accepts %s', (value) => {
    expect(isDayWithoutTime(value)).toBe(true);
  });

  it.each([
    '2026-01-01T00:00:00Z',
    '2026-01-01 10:00',
    'on 2026-01-01',
    '2026-1-1',
    '',
    Date.UTC(2026, 0, 1),
    2026,
    new Date('2026-01-01'),
    undefined,
  ])('refuses %o', (value) => {
    expect(isDayWithoutTime(value)).toBe(false);
  });
});
