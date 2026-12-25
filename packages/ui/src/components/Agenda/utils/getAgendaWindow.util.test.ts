import { describe, expect, it } from 'vite-plus/test';

import type { AgendaEvent } from '#ui/components/Agenda/Agenda.types';

import { getAgendaWindow } from './getAgendaWindow.util';

type EventArgs = {
  readonly end: string;
  readonly start: string;
};

const event = ({ end, start }: EventArgs): AgendaEvent => ({
  end: `2026-12-07T${end}:00+01:00`,
  id: start,
  kind: 'booking',
  label: start,
  resourceId: 'a',
  start: `2026-12-07T${start}:00+01:00`,
});

const BASE = {
  dates: ['2026-12-07'],
  endHour: undefined,
  events: [],
  openRanges: [],
  startHour: undefined,
  timeZone: 'Europe/Amsterdam',
};

describe('getAgendaWindow', () => {
  it.each([
    {
      case: 'nothing to place',
      expected: { end: 1080, start: 480 },
      overrides: {},
    },
    {
      case: 'the hours given',
      expected: { end: 720, start: 540 },
      overrides: {
        endHour: 12,
        events: [event({ end: '07:00', start: '06:00' })],
        startHour: 9,
      },
    },
    {
      case: 'the hours around the events and open ranges',
      expected: { end: 960, start: 420 },
      overrides: {
        events: [event({ end: '15:10', start: '10:00' })],
        openRanges: [
          {
            end: '2026-12-07T09:00:00+01:00',
            resourceId: 'a',
            start: '2026-12-07T07:45:00+01:00',
          },
        ],
      },
    },
    {
      case: 'an end hour before the start hour',
      expected: { end: 660, start: 600 },
      overrides: { endHour: 9, startHour: 10 },
    },
    {
      case: 'an end hour equal to the start hour',
      expected: { end: 660, start: 600 },
      overrides: { endHour: 10, startHour: 10 },
    },
    {
      case: 'an end hour past midnight',
      expected: { end: 1440, start: 1320 },
      overrides: { endHour: 26, startHour: 22 },
    },
  ])('spans $case', ({ expected, overrides }) => {
    expect(getAgendaWindow({ ...BASE, ...overrides })).toEqual(expected);
  });
});
