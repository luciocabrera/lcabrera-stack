import { afterEach, expect, it, vi } from 'vite-plus/test';

import { readUtcDayOfMonth } from './readUtcDayOfMonth.util';

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each(['America/New_York', 'Asia/Tokyo'])(
  'reads the UTC day in a runtime in %s',
  (timeZone) => {
    vi.stubEnv('TZ', timeZone);

    expect(
      ['2026-01-01T00:30:00Z', '2026-01-01T23:30:00Z'].map((value) =>
        readUtcDayOfMonth(new Date(value)),
      ),
    ).toStrictEqual([1, 1]);
  },
);
