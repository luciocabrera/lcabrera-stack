import type { AgendaTarget } from '#ui/components/Agenda/Agenda.types';

import { AGENDA, AGENDA_CORNERS } from '#ui/components/Agenda/Agenda.constants';
import { resolveGridFocusKey } from '#ui/components/Table/contexts/TableFocus/focus/actions/utils/resolveGridFocusKey.util';

import { pickAgendaTarget } from './pickAgendaTarget.util';

type ResolveAgendaFocusMoveArgs = {
  readonly current: AgendaTarget;
  readonly isRangeModifier: boolean;
  readonly key: string;
  readonly targets: readonly AgendaTarget[];
};

export const resolveAgendaFocusMove = ({
  current,
  isRangeModifier,
  key,
  targets,
}: ResolveAgendaFocusMoveArgs) => {
  const move = resolveGridFocusKey({
    columnIndex: current.columnIndex,
    isRangeModifier,
    key,
    lastColumnIndex: Math.max(...targets.map(({ columnIndex }) => columnIndex)),
    lastRowIndex:
      targets.filter(({ columnIndex }) => columnIndex === current.columnIndex)
        .length - 1,
    pageRows: AGENDA.pageTargets,
    rowIndex: current.order,
  });

  if (move === undefined) return;

  const next = pickAgendaTarget({
    corner: isRangeModifier ? AGENDA_CORNERS.get(key) : undefined,
    current,
    move,
    targets,
  });

  return next === undefined || next.key === current.key ? undefined : next;
};
