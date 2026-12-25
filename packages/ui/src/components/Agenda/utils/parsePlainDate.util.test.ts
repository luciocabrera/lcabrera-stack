import { describe, expect, it } from 'vite-plus/test';

import { parsePlainDate } from './parsePlainDate.util';

describe('parsePlainDate', () => {
  it('reads a date as the start of that day on a clock with no offset', () => {
    expect(parsePlainDate('2026-03-29')).toBe(Date.UTC(2026, 2, 29));
  });

  it('reads a malformed date as no time at all', () => {
    expect(parsePlainDate('29/03/2026')).toBeNaN();
  });
});
