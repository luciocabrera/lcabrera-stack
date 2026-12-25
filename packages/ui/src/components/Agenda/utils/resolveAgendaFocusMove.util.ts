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
  const corner = isRangeModifier ? AGENDA_CORNERS.get(key) : undefined;
  const move = resolveGridFocusKey({
    columnIndex: current.columnIndex,
    isRangeModifier: false,
    key,
    lastColumnIndex: Math.max(...targets.map(({ columnIndex }) => columnIndex)),
    lastRowIndex: current.order,
    pageRows: AGENDA.pageTargets,
    rowIndex: current.order,
  });
  const next =
    corner === undefined
      ? move && pickAgendaTarget({ current, move, targets })
      : targets.at(corner);

  return next === undefined || next.key === current.key ? undefined : next;
};
