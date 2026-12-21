import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { createDayReader } from './createDayReader.util';

const JSON_NULL: unknown = JSON.parse('null');

const toIsoDay = (day: number | undefined) =>
  day === undefined
    ? undefined
    : new Date(day * 86_400_000).toISOString().slice(0, 10);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('createDayReader', () => {
  it.each([
    { expected: '2026-01-01', timeZone: 'UTC', value: '2026-01-01T00:30:00Z' },
    {
      expected: '2025-12-31',
      timeZone: 'America/New_York',
      value: '2026-01-01T00:30:00Z',
    },
    {
      expected: '2026-01-01',
      timeZone: 'Asia/Tokyo',
      value: '2025-12-31T15:00:00Z',
    },
    {
      expected: '2025-12-31',
      timeZone: 'Asia/Tokyo',
      value: '2025-12-31T14:59:59.999Z',
    },
    {
      expected: '2024-02-29',
      timeZone: 'America/New_York',
      value: '2024-03-01T04:59:59Z',
    },
    {
      expected: '2026-06-02',
      timeZone: 'Pacific/Kiritimati',
      value: '2026-06-01T10:00:00Z',
    },
    {
      expected: '1969-12-31',
      timeZone: 'UTC',
      value: '1969-12-31T23:00:00Z',
    },
  ])('reads $value as $expected in $timeZone', (example) => {
    const readDay = createDayReader(example.timeZone);

    expect(toIsoDay(readDay(example.value))).toBe(example.expected);
  });

  it.each(['America/New_York', 'Asia/Tokyo', 'UTC'])(
    'keeps a day without a time in %s, set on the column or by the runtime',
    (timeZone) => {
      vi.stubEnv('TZ', timeZone);

      expect(
        [createDayReader(timeZone), createDayReader()].map((readDay) =>
          toIsoDay(readDay('2026-01-01')),
        ),
      ).toStrictEqual(['2026-01-01', '2026-01-01']);
    },
  );

  it.each(['America/New_York', 'Asia/Tokyo', 'UTC'])(
    'reads a Date at local midnight as that day in a runtime in %s',
    (timeZone) => {
      vi.stubEnv('TZ', timeZone);

      const day = createDayReader()(new Date(2026, 0, 1));

      expect(toIsoDay(day)).toBe('2026-01-01');
    },
  );

  it('reads a number as a timestamp', () => {
    const timestamp = Date.parse('2025-12-31T20:00:00Z');
    const day = createDayReader('Asia/Tokyo')(timestamp);

    expect(toIsoDay(day)).toBe('2026-01-01');
  });

  it.each([
    'soon',
    ' ',
    '',
    Number.NaN,
    new Date('soon'),
    JSON_NULL,
    undefined,
    {},
  ])('reads no day from %o', (value) => {
    expect(createDayReader('UTC')(value)).toBeUndefined();
  });
});
