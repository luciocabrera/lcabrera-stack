import type { AgendaHeaderPositions } from '#ui/components/Agenda/Agenda.types';

import { AGENDA_ROW_STEPS } from '#ui/components/Agenda/Agenda.constants';

type ResolveAgendaHeaderMoveFromDayArgs = {
  readonly columnIndex: number | undefined;
  readonly day: AgendaHeaderPositions['days'][number];
  readonly headers: AgendaHeaderPositions;
  readonly index: number;
  readonly key: string;
};

export const resolveAgendaHeaderMoveFromDay = ({
  columnIndex,
  day,
  headers,
  index,
  key,
}: ResolveAgendaHeaderMoveFromDayArgs) => {
  const step = AGENDA_ROW_STEPS.get(key);

  if (key !== 'ArrowDown') {
    return step === undefined ? undefined : headers.days[index + step];
  }

  const column = Math.min(
    Math.max(columnIndex ?? day.columnIndex, day.columnIndex),
    day.columnIndex + day.span - 1,
  );

  return headers.resources.find((header) => header.columnIndex === column);
};
