import { describe, expect, it } from 'vite-plus/test';

import type {
  AgendaColumn,
  AgendaEvent,
} from '#ui/components/Agenda/Agenda.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { getAgendaBlocks } from './getAgendaBlocks.util';

const COLUMN: AgendaColumn = {
  date: '2026-12-07',
  dayName: 'Monday 7 December',
  isDayStart: true,
  isToday: false,
  key: '2026-12-07/ana',
  resource: { id: 'ana', label: 'Ana' },
};

type EventArgs = Partial<AgendaEvent> & {
  readonly from: string;
  readonly id: string;
  readonly to: string;
};

const event = ({ from, id, to, ...overrides }: EventArgs): AgendaEvent => ({
  end: `2026-12-07T${to}:00+01:00`,
  id,
  kind: 'booking',
  label: `Event ${id}`,
  resourceId: 'ana',
  start: `2026-12-07T${from}:00+01:00`,
  ...overrides,
});

const getBlocks = (events: readonly AgendaEvent[]) =>
  getAgendaBlocks({
    column: COLUMN,
    events,
    locale: 'en-GB',
    slotMinutes: 15,
    texts: DEFAULT_TRANSLATIONS.agenda,
    timeZone: 'Europe/Amsterdam',
    window: { end: 660, start: 540 },
  });

describe('getAgendaBlocks', () => {
  it('places an event by the row it starts in, its offset into that row and the rows it spans', () => {
    expect(getBlocks([event({ from: '09:20', id: 'a', to: '10:05' })])).toEqual(
      [
        expect.objectContaining({
          end: 605,
          key: '2026-12-07/ana/event/a',
          lane: 0,
          lanes: 1,
          name: 'Event a, Ana, 09:20–10:05',
          offset: expect.closeTo(1 / 3),
          row: 1,
          span: 3,
          start: 560,
          times: '09:20–10:05',
        }),
      ],
    );
  });

  it('leaves out the events of another resource and those outside the window', () => {
    expect(
      getBlocks([
        event({ from: '09:00', id: 'other', resourceId: 'ben', to: '09:30' }),
        event({ from: '07:00', id: 'early', to: '08:00' }),
      ]),
    ).toEqual([]);
  });

  it('names time off as time off and keeps the times of an event cut by the window', () => {
    const [timeOff, cut] = getBlocks([
      event({
        from: '09:00',
        id: 'off',
        kind: 'timeOff',
        label: 'Dentist',
        to: '09:30',
      }),
      event({ from: '08:00', id: 'cut', to: '09:30' }),
    ]);

    expect(timeOff?.name).toBe('Time off: Dentist, Ana, 09:00–09:30');
    expect(cut).toEqual(
      expect.objectContaining({
        name: 'Event cut, Ana, 08:00–09:30',
        row: 0,
        span: 2,
        start: 540,
      }),
    );
  });

  it('hands the label of every mark to the text that names the block', () => {
    const [block] = getAgendaBlocks({
      column: COLUMN,
      events: [
        event({
          from: '09:00',
          id: 'marked',
          marks: [
            { key: 'paid', label: 'Paid' },
            { icon: 'icon', key: 'note', label: 'Has a note' },
          ],
          to: '09:30',
        }),
      ],
      locale: 'en-GB',
      slotMinutes: 15,
      texts: {
        ...DEFAULT_TRANSLATIONS.agenda,
        event: ({ label, marks }) => `${label} [${marks.join('|')}]`,
      },
      timeZone: 'Europe/Amsterdam',
      window: { end: 660, start: 540 },
    });

    expect(block?.name).toBe('Event marked [Paid|Has a note]');
  });
});
