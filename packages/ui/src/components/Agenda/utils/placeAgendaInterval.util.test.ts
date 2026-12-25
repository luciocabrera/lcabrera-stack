import { describe, expect, it } from 'vite-plus/test';

import { placeAgendaInterval } from './placeAgendaInterval.util';

const WINDOW = { end: 18 * 60, start: 8 * 60 };

type PlaceArgs = {
  readonly date: string;
  readonly end: string;
  readonly start: string;
};

const placeAllDay = ({ date, end, start }: PlaceArgs) =>
  placeAgendaInterval({
    date,
    end,
    start,
    timeZone: 'Europe/Amsterdam',
    window: { end: 1440, start: 0 },
  });

describe('placeAgendaInterval', () => {
  it.each([
    {
      case: 'inside the window',
      end: '2026-12-07T10:30:00+01:00',
      expected: { end: 630, start: 540 },
      start: '2026-12-07T09:00:00+01:00',
    },
    {
      case: 'from the day before, cut at the window start',
      end: '2026-12-07T09:00:00+01:00',
      expected: { end: 540, start: 480 },
      start: '2026-12-06T22:00:00+01:00',
    },
    {
      case: 'into the next day, cut at the window end',
      end: '2026-12-08T02:00:00+01:00',
      expected: { end: 1080, start: 1020 },
      start: '2026-12-07T17:00:00+01:00',
    },
    {
      case: 'given as dates',
      end: new Date('2026-12-07T09:15:00Z'),
      expected: { end: 615, start: 600 },
      start: new Date('2026-12-07T09:00:00Z'),
    },
  ])('places an interval $case', ({ end, expected, start }) => {
    expect(
      placeAgendaInterval({
        date: '2026-12-07',
        end,
        start,
        timeZone: 'Europe/Amsterdam',
        window: WINDOW,
      }),
    ).toEqual(expected);
  });

  it.each([
    { end: '2026-12-07T08:00:00+01:00', start: '2026-12-07T06:00:00+01:00' },
    { end: '2026-12-07T20:00:00+01:00', start: '2026-12-07T18:00:00+01:00' },
    { end: '2026-12-06T12:00:00+01:00', start: '2026-12-06T10:00:00+01:00' },
    { end: '2026-12-07T09:00:00+01:00', start: '2026-12-07T09:00:00+01:00' },
    { end: '2026-12-07T09:00:00+01:00', start: '2026-12-07T09:30:00+01:00' },
    { end: 'later', start: 'soon' },
    { end: 'later', start: '2026-12-07T09:00:00+01:00' },
    { end: '2026-12-07T09:00:00+01:00', start: 'soon' },
  ])('places nothing from $start to $end', ({ end, start }) => {
    expect(
      placeAgendaInterval({
        date: '2026-12-07',
        end,
        start,
        timeZone: 'Europe/Amsterdam',
        window: WINDOW,
      }),
    ).toBeUndefined();
  });

  it('places the wall clock across a skipped hour and the elapsed time where the clock goes back', () => {
    expect(
      placeAllDay({
        date: '2026-03-29',
        end: '2026-03-29T01:30:00Z',
        start: '2026-03-29T00:30:00Z',
      }),
    ).toEqual({ end: 210, start: 90 });
    expect(
      placeAllDay({
        date: '2026-10-25',
        end: '2026-10-25T01:15:00Z',
        start: '2026-10-25T00:45:00Z',
      }),
    ).toEqual({ end: 195, start: 165 });
    expect(
      placeAllDay({
        date: '2026-10-25',
        end: '2026-10-25T01:30:00Z',
        start: '2026-10-25T00:30:00Z',
      }),
    ).toEqual({ end: 210, start: 150 });
  });
});
