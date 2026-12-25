import { describe, expect, it } from 'vite-plus/test';

import { toGroupPeriodLabel } from './to-group-period-label.util.ts';

type CalendarArgs = {
  readonly day?: number;
  readonly month: number;
  readonly year: number;
};

const local = ({ day = 1, month, year }: CalendarArgs) =>
  new Date(year, month - 1, day);

describe('toGroupPeriodLabel', () => {
  it('heads each period by what distinguishes it', () => {
    const start = local({ day: 14, month: 6, year: 2021 });

    expect(
      toGroupPeriodLabel({ isZoned: false, period: 'year', value: start }),
    ).toBe('2021');
    expect(
      toGroupPeriodLabel({ isZoned: false, period: 'quarter', value: start }),
    ).toBe('2021-Q2');
    expect(
      toGroupPeriodLabel({ isZoned: false, period: 'month', value: start }),
    ).toBe('2021-06');
    expect(
      toGroupPeriodLabel({ isZoned: false, period: 'day', value: start }),
    ).toBe('2021-06-14');
  });

  it('numbers quarters from the month, at both ends', () => {
    expect(
      toGroupPeriodLabel({
        isZoned: false,
        period: 'quarter',
        value: local({ month: 1, year: 2021 }),
      }),
    ).toBe('2021-Q1');
    expect(
      toGroupPeriodLabel({
        isZoned: false,
        period: 'quarter',
        value: local({ month: 12, year: 2021 }),
      }),
    ).toBe('2021-Q4');
  });

  it('reads an unzoned value in the frame it was written in', () => {
    expect(
      toGroupPeriodLabel({
        isZoned: false,
        period: 'month',
        value: local({ month: 1, year: 2021 }),
      }),
    ).toBe('2021-01');
  });

  it('reads a zoned value in UTC, which is where it was truncated', () => {
    expect(
      toGroupPeriodLabel({
        isZoned: true,
        period: 'month',
        value: new Date('2021-01-01T00:00:00.000Z'),
      }),
    ).toBe('2021-01');
  });

  it.each<{
    readonly label: string;
    readonly period: 'day' | 'month' | 'quarter' | 'year';
    readonly timeZone: string;
    readonly value: string;
  }>([
    {
      label: '2026-12-26',
      period: 'day',
      timeZone: 'Europe/Madrid',
      value: '2026-12-25T23:00:00Z',
    },
    {
      label: '2026-03-29',
      period: 'day',
      timeZone: 'Europe/Madrid',
      value: '2026-03-28T23:00:00Z',
    },
    {
      label: '2026-12',
      period: 'month',
      timeZone: 'Europe/Madrid',
      value: '2026-11-30T23:00:00Z',
    },
    {
      label: '2026-Q1',
      period: 'quarter',
      timeZone: 'Pacific/Kiritimati',
      value: '2025-12-31T10:00:00Z',
    },
    {
      label: '2026',
      period: 'year',
      timeZone: 'Pacific/Kiritimati',
      value: '2025-12-31T10:00:00Z',
    },
  ])(
    'reads a $period that started at $value in $timeZone, where it was truncated',
    ({ label, period, timeZone, value }) => {
      expect(
        toGroupPeriodLabel({
          isZoned: true,
          period,
          timeZone,
          value: new Date(value),
        }),
      ).toBe(label);
    },
  );

  it('pads a year below four digits rather than shortening the heading', () => {
    const ancient = new Date(Date.UTC(2000, 2, 1));

    ancient.setUTCFullYear(7);

    expect(
      toGroupPeriodLabel({ isZoned: true, period: 'month', value: ancient }),
    ).toBe('0007-03');
  });

  it('answers nothing for a value that is not a date, so the caller can fall back', () => {
    expect(
      toGroupPeriodLabel({ isZoned: false, period: 'month', value: 'March' }),
    ).toBeUndefined();
    expect(
      toGroupPeriodLabel({
        isZoned: false,
        period: 'month',
        value: null,
      }),
    ).toBeUndefined();
    expect(
      toGroupPeriodLabel({
        isZoned: false,
        period: 'month',
        value: new Date('nonsense'),
      }),
    ).toBeUndefined();
  });
});
