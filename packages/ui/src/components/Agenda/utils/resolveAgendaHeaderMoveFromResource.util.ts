import type {
  AgendaHeaderPositions,
  AgendaTargetPosition,
} from '#ui/components/Agenda/Agenda.types';

import { AGENDA_ROW_STEPS } from '#ui/components/Agenda/Agenda.constants';

type ResolveAgendaHeaderMoveFromResourceArgs = {
  readonly headers: AgendaHeaderPositions;
  readonly index: number;
  readonly key: string;
  readonly resource: AgendaHeaderPositions['resources'][number];
  readonly targets: readonly AgendaTargetPosition[];
};

export const resolveAgendaHeaderMoveFromResource = ({
  headers,
  index,
  key,
  resource,
  targets,
}: ResolveAgendaHeaderMoveFromResourceArgs) => {
  const step = AGENDA_ROW_STEPS.get(key);

  if (key === 'ArrowUp') {
    return headers.days.find(
      ({ columnIndex, span }) => resource.columnIndex < columnIndex + span,
    );
  }

  if (key === 'ArrowDown') {
    return targets.find(
      ({ columnIndex, order }) =>
        columnIndex === resource.columnIndex && order === 0,
    );
  }

  return step === undefined ? undefined : headers.resources[index + step];
};
