import { describe, expect, it } from 'vite-plus/test';

import type {
  AgendaBlock,
  AgendaColumn,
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

type GetCellsArgs = {
  readonly blocks?: readonly AgendaBlock[];
  readonly isSelectable?: boolean;
  readonly openRanges?: readonly AgendaOpenRange[];
};

const getCells = ({
  blocks = [],
  isSelectable = true,
  openRanges,
}: GetCellsArgs = {}) =>
  getAgendaSlotCells({
    blocks,
    column: COLUMN,
    isSelectable,
    locale: 'en-GB',
    openRanges,
    rowStarts: [60, 120, 180, 240],
    slotMinutes: 60,
    texts: DEFAULT_TRANSLATIONS.agenda,
    timeZone: 'Europe/Amsterdam',
    window: { end: 300, start: 60 },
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
