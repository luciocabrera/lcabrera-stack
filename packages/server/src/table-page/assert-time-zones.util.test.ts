import { describe, expect, it } from 'vite-plus/test';

import { assertTimeZones } from './assert-time-zones.util.ts';

describe('assertTimeZones', () => {
  it.each(['Europe/Madrid', 'UTC', 'asia/tokyo', '+01:00'])(
    'accepts the time zone %s on an allowed column',
    (timeZone) => {
      expect(() =>
        assertTimeZones({
          columns: ['id', 'starts_at'],
          timeZones: { starts_at: timeZone },
        }),
      ).not.toThrow();
    },
  );

  it('accepts an empty map', () => {
    expect(() => assertTimeZones({ columns: [], timeZones: {} })).not.toThrow();
  });

  it('refuses a column outside the allowed ones, naming it', () => {
    expect(() =>
      assertTimeZones({
        columns: ['id', 'starts_at'],
        timeZones: { start_at: 'UTC' },
      }),
    ).toThrow(
      new RangeError(
        'timeZones names the column "start_at", which is not one of the allowed columns.',
      ),
    );
  });

  it.each(['Nope/Zone', ''])(
    'refuses the time zone "%s", naming the column and the zone',
    (timeZone) => {
      expect(() =>
        assertTimeZones({
          columns: ['starts_at'],
          timeZones: { starts_at: timeZone },
        }),
      ).toThrow(
        new RangeError(
          `timeZones gives the column "starts_at" the time zone "${timeZone}", which is not one the runtime knows.`,
        ),
      );
    },
  );

  it('checks the zones but not the columns when it is given no columns', () => {
    expect(() =>
      assertTimeZones({ timeZones: { anything: 'UTC' } }),
    ).not.toThrow();
    expect(() =>
      assertTimeZones({ timeZones: { anything: 'Nope/Zone' } }),
    ).toThrow(RangeError);
  });

  it('keeps the runtime error as the cause', () => {
    const thrown = (() => {
      try {
        assertTimeZones({ timeZones: { starts_at: 'Nope/Zone' } });
      } catch (error) {
        return error;
      }
    })();

    expect((thrown as Error).cause).toBeInstanceOf(RangeError);
  });
});
