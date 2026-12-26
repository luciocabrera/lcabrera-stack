import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { getAgendaLayout } from './getAgendaLayout.util';

const RESOURCES = [
  { id: 'ana', label: 'Ana' },
  { id: 'ben', label: 'Ben' },
];

const getLayout = (view: 'day' | 'week') =>
  getAgendaLayout({
    date: '2026-12-09',
    endHour: 10,
    events: [
      {
        end: '2026-12-09T09:30:00+01:00',
        id: 'a',
        kind: 'booking',
        label: 'A',
        resourceId: 'ben',
        start: '2026-12-09T09:00:00+01:00',
      },
    ],
    isSelectable: true,
    locale: 'en-GB',
    openRanges: undefined,
    resources: RESOURCES,
    slotMinutes: 30,
    startHour: 9,
    texts: DEFAULT_TRANSLATIONS.agenda,
    timeZone: 'Europe/Amsterdam',
    today: '2026-12-09',
    view,
    weekStartsOn: 1,
  });

describe('getAgendaLayout', () => {
  it('lays out a day as a column per resource and a row per slot', () => {
    const layout = getLayout('day');

    expect(layout.days).toEqual([
      {
        date: '2026-12-09',
        isToday: true,
        label: 'Wed 9 Dec',
        name: 'Wednesday 9 December',
      },
    ]);
    expect(layout.columns.map(({ key }) => key)).toEqual([
      '2026-12-09/ana',
      '2026-12-09/ben',
    ]);
    expect(
      layout.rows.map(({ cells, isHour, label }) => ({
        isHour,
        label,
        states: cells.map(({ state }) => state),
      })),
    ).toEqual([
      { isHour: true, label: '9:00', states: ['free', 'busy'] },
      { isHour: false, label: '9:30', states: ['free', 'free'] },
    ]);
    expect(
      layout.targets.map(({ columnIndex, order }) => [columnIndex, order]),
    ).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]);
  });

  it('lays out a week as the resources of each day in turn', () => {
    const layout = getLayout('week');

    expect(layout.columns).toHaveLength(14);
    expect(
      layout.columns
        .slice(0, 3)
        .map(({ date, isDayStart, resource }) => [
          date,
          resource.id,
          isDayStart,
        ]),
    ).toEqual([
      ['2026-12-07', 'ana', true],
      ['2026-12-07', 'ben', false],
      ['2026-12-08', 'ana', true],
    ]);
    expect(layout.rows[0]?.cells).toHaveLength(14);
  });

  it('lists every block its cells draw, each under the key of its day, resource and event', () => {
    const layout = getLayout('week');

    expect(layout.blocks.map(({ key }) => key)).toEqual([
      '2026-12-09/ben/event/a',
    ]);
    expect(layout.blocks).toEqual(
      layout.rows.flatMap(({ cells }) => cells.flatMap(({ blocks }) => blocks)),
    );
  });
});
