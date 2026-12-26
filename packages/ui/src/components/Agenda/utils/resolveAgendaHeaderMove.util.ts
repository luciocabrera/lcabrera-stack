import type {
  AgendaHeaderPositions,
  AgendaTargetPosition,
} from '#ui/components/Agenda/Agenda.types';

import { resolveAgendaHeaderMoveFromDay } from './resolveAgendaHeaderMoveFromDay.util';
import { resolveAgendaHeaderMoveFromResource } from './resolveAgendaHeaderMoveFromResource.util';
import { resolveAgendaHeaderMoveFromTarget } from './resolveAgendaHeaderMoveFromTarget.util';

type ResolveAgendaHeaderMoveArgs = {
  readonly columnIndex: number | undefined;
  readonly fromKey: string | undefined;
  readonly headers: AgendaHeaderPositions;
  readonly key: string;
  readonly targets: readonly AgendaTargetPosition[];
};

export const resolveAgendaHeaderMove = ({
  columnIndex,
  fromKey,
  headers,
  key,
  targets,
}: ResolveAgendaHeaderMoveArgs) => {
  const target = targets.find((candidate) => candidate.key === fromKey);

  if (target !== undefined) {
    return resolveAgendaHeaderMoveFromTarget({ headers, key, target });
  }

  const dayIndex = headers.days.findIndex((header) => header.key === fromKey);
  const day = headers.days[dayIndex];

  if (day !== undefined) {
    return resolveAgendaHeaderMoveFromDay({
      columnIndex,
      day,
      headers,
      index: dayIndex,
      key,
    });
  }

  const resourceIndex = headers.resources.findIndex(
    (header) => header.key === fromKey,
  );
  const resource = headers.resources[resourceIndex];

  return (
    resource &&
    resolveAgendaHeaderMoveFromResource({
      headers,
      index: resourceIndex,
      key,
      resource,
      targets,
    })
  );
};
