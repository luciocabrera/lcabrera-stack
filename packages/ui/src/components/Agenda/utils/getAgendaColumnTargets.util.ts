import type {
  AgendaBlock,
  AgendaCell,
} from '#ui/components/Agenda/Agenda.types';

type GetAgendaColumnTargetsArgs = {
  readonly blocks: readonly AgendaBlock[];
  readonly cells: readonly AgendaCell[];
  readonly columnIndex: number;
  readonly slotMinutes: number;
};

export const getAgendaColumnTargets = ({
  blocks,
  cells,
  columnIndex,
  slotMinutes,
}: GetAgendaColumnTargetsArgs) =>
  [
    ...cells
      .filter(({ slot }) => slot !== undefined)
      .map(({ key, start }) => ({
        end: start + slotMinutes,
        key,
        lane: 0,
        start,
      })),
    ...blocks.map(({ end, key, lane, start }) => ({ end, key, lane, start })),
  ]
    .toSorted((a, b) => a.start - b.start || a.lane - b.lane)
    .map(({ end, key, start }, order) => ({
      columnIndex,
      end,
      key,
      order,
      start,
    }));
