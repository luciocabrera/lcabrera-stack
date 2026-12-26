import type {
  AgendaHeaderPositions,
  AgendaTargetPosition,
} from '#ui/components/Agenda/Agenda.types';

export const headerMoveFixture: {
  readonly headers: AgendaHeaderPositions;
  readonly targets: readonly AgendaTargetPosition[];
} = {
  headers: {
    days: ['d0', 'd1'].map((key, index) => ({
      columnIndex: index * 2,
      key,
      span: 2,
    })),
    resources: ['r0', 'r1', 'r2', 'r3'].map((key, columnIndex) => ({
      columnIndex,
      key,
    })),
  },
  targets: [{ columnIndex: 1, key: 't1', order: 0 }],
};
