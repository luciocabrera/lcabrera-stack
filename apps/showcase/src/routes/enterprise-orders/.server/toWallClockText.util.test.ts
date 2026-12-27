import { afterEach, expect, it, vi } from 'vite-plus/test';

import { toWallClockText } from './toWallClockText.util';

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each(['America/New_York', 'UTC', 'Asia/Tokyo'])(
  'reads the date and time a column without a zone holds, in a server in %s',
  (timeZone) => {
    vi.stubEnv('TZ', timeZone);

    expect(toWallClockText(new Date(2021, 0, 1))).toBe('2021-01-01 00:00:00');
    expect(toWallClockText(new Date(2021, 11, 31, 23, 5, 9))).toBe(
      '2021-12-31 23:05:09',
    );
  },
);
