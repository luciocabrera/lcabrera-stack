import { describe, expect, it } from 'vite-plus/test';

import type {
  AgendaBlock,
  AgendaColumn,
  AgendaEvent,
  AgendaOpenRange,
} from '#ui/components/Agenda/Agenda.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { getAgendaSlotCells } from './getAgendaSlotCells.util';

const COLUMN: AgendaColumn = {
  date: '2026-03-29',
  dayName: 'Sunday 29 March',
  isDayStart: true,
  isToday: false,
  key: '2026-03-29/ana',
  resource: { id: 'ana', label: 'Ana' },
};

const FALL_BACK: AgendaColumn = {
  ...COLUMN,
  date: '2026-10-25',
  dayName: 'Sunday 25 October',
  key: '2026-10-25/ana',
};

const QUARTERS_FROM_ONE = Array.from(
  { length: 12 },
  (_, index) => 60 + index * 15,
);

type BookingArgs = {
  readonly end: string;
  readonly start: string;
};

const booking = ({ end, start }: BookingArgs) =>
  ({
    end,
    id: start,
    kind: 'booking',
    label: 'Booking',
    resourceId: 'ana',
    start,
  }) satisfies AgendaEvent;

type GetCellsArgs = {
  readonly blocks?: readonly AgendaBlock[];
  readonly column?: AgendaColumn;
  readonly events?: readonly AgendaEvent[];
  readonly isSelectable?: boolean;
  readonly openRanges?: readonly AgendaOpenRange[];
  readonly rowStarts?: readonly number[];
  readonly slotMinutes?: number;
};

const getCells = ({
  blocks = [],
  column = COLUMN,
  events = [],
  isSelectable = true,
  openRanges,
  rowStarts = [60, 120, 180, 240],
  slotMinutes = 60,
}: GetCellsArgs = {}) =>
  getAgendaSlotCells({
    blocks,
    column,
    events,
    isSelectable,
    locale: 'en-GB',
    openRanges,
    rowStarts,
    slotMinutes,
    texts: DEFAULT_TRANSLATIONS.agenda,
    timeZone: 'Europe/Amsterdam',
  });

describe('getAgendaSlotCells', () => {
  it('closes the hour the clocks skip and gives every other free slot its instants', () => {
    const cells = getCells();

    expect(cells.map(({ state }) => state)).toEqual([
      'free',
      'closed',
      'free',
      'free',
    ]);
    expect(cells[2]?.slot).toEqual({
      name: 'Ana, Sunday 29 March, 03:00–04:00',
      slot: {
        date: '2026-03-29',
        end: new Date('2026-03-29T02:00:00Z'),
        resource: COLUMN.resource,
        start: new Date('2026-03-29T01:00:00Z'),
        time: '03:00',
      },
    });
  });

  it('marks a slot an event overlaps as busy and keeps the event in the row it starts in', () => {
    const block = { end: 200, row: 2, start: 190 } as AgendaBlock;
    const cells = getCells({ blocks: [block] });

    expect(cells.map(({ state }) => state)).toEqual([
      'free',
      'closed',
      'busy',
      'free',
    ]);
    expect(cells.map(({ blocks }) => blocks.length)).toEqual([0, 0, 1, 0]);
  });

  it.each([
    {
      blocks: [{ end: 270, row: 3, start: 240 } as AgendaBlock],
      case: 'a block that starts where a slot ends',
      expected: ['free', 'closed', 'free', 'busy'],
      openRanges: undefined,
    },
    {
      blocks: [],
      case: 'a range that ends inside a slot',
      expected: ['free', 'closed', 'closed', 'closed'],
      openRanges: [
        {
          end: '2026-03-29T01:30:00Z',
          resourceId: 'ana',
          start: '2026-03-29T00:00:00Z',
        },
      ],
    },
    {
      blocks: [],
      case: 'a range longer than one slot',
      expected: ['closed', 'closed', 'free', 'free'],
      openRanges: [
        {
          end: '2026-03-29T03:00:00Z',
          resourceId: 'ana',
          start: '2026-03-29T01:00:00Z',
        },
      ],
    },
  ])(
    'keeps the slot states exact at the edges of $case',
    ({ blocks, expected, openRanges }) => {
      expect(
        getCells({ blocks, openRanges }).map(({ state }) => state),
      ).toEqual(expected);
    },
  );

  it('ends a slot in the hour the clocks repeat with its first occurrence', () => {
    const cells = getCells({
      blocks: [{ end: 150, row: 5, start: 135 } as AgendaBlock],
      column: FALL_BACK,
      events: [
        booking({ end: '2026-10-25T01:30:00Z', start: '2026-10-25T01:15:00Z' }),
      ],
      rowStarts: QUARTERS_FROM_ONE,
      slotMinutes: 15,
    });

    expect(
      cells
        .map(({ slot }) => slot?.slot)
        .filter((slot) => slot !== undefined)
        .map(({ end, start }) => (end.getTime() - start.getTime()) / 60_000),
    ).toEqual(Array.from({ length: 11 }, () => 15));
    expect(cells[7]?.slot).toEqual({
      name: 'Ana, Sunday 25 October, 02:45–03:00',
      slot: {
        date: '2026-10-25',
        end: new Date('2026-10-25T01:00:00Z'),
        resource: COLUMN.resource,
        start: new Date('2026-10-25T00:45:00Z'),
        time: '02:45',
      },
    });
  });

  it('marks a slot busy when an event covers its first occurrence but not its row', () => {
    const cells = getCells({
      blocks: [
        { end: 140, row: 0, start: 60 } as AgendaBlock,
        { end: 180, row: 7, start: 165 } as AgendaBlock,
      ],
      column: FALL_BACK,
      events: [
        booking({ end: '2026-10-25T01:20:00Z', start: '2026-10-24T23:00:00Z' }),
        booking({ end: '2026-10-25T02:00:00Z', start: '2026-10-25T01:45:00Z' }),
      ],
      rowStarts: QUARTERS_FROM_ONE,
      slotMinutes: 15,
    });

    expect(cells.map(({ state }) => state)).toEqual([
      'busy',
      'busy',
      'busy',
      'busy',
      'busy',
      'busy',
      'busy',
      'busy',
      'free',
      'free',
      'free',
      'free',
    ]);
  });

  it.each([
    {
      case: 'they skip',
      column: COLUMN,
      expected: ['closed', 'closed', 'free'],
    },
    {
      case: 'they repeat',
      column: FALL_BACK,
      expected: ['free', 'closed', 'free'],
    },
  ])(
    'closes a slot the clocks change in the middle of when $case an hour',
    ({ column, expected }) => {
      expect(
        getCells({ column, rowStarts: [90, 150, 210] }).map(
          ({ state }) => state,
        ),
      ).toEqual(expected);
    },
  );

  it('keys each cell by its column and its minute', () => {
    expect(getCells().map(({ key }) => key)).toEqual([
      '2026-03-29/ana/60',
      '2026-03-29/ana/120',
      '2026-03-29/ana/180',
      '2026-03-29/ana/240',
    ]);
  });

  it('closes the slots outside the resource ranges and offers no slot when nothing selects one', () => {
    const open = getCells({
      openRanges: [
        {
          end: '2026-03-29T03:00:00Z',
          resourceId: 'ana',
          start: '2026-03-29T02:00:00Z',
        },
        {
          end: '2026-03-29T03:00:00Z',
          resourceId: 'ben',
          start: '2026-03-28T23:00:00Z',
        },
      ],
    });

    expect(open.map(({ state }) => state)).toEqual([
      'closed',
      'closed',
      'closed',
      'free',
    ]);
    expect(
      getCells({ isSelectable: false }).filter(
        ({ slot }) => slot !== undefined,
      ),
    ).toEqual([]);
  });
});
