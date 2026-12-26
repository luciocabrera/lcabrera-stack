import type {
  AgendaHeaderPositions,
  AgendaTargetPosition,
} from '#ui/components/Agenda/Agenda.types';

type ResolveAgendaHeaderMoveFromTargetArgs = {
  readonly headers: AgendaHeaderPositions;
  readonly key: string;
  readonly target: AgendaTargetPosition;
};

export const resolveAgendaHeaderMoveFromTarget = ({
  headers,
  key,
  target,
}: ResolveAgendaHeaderMoveFromTargetArgs) =>
  key === 'ArrowUp' && target.order === 0
    ? headers.resources.find(
        ({ columnIndex }) => columnIndex === target.columnIndex,
      )
    : undefined;
