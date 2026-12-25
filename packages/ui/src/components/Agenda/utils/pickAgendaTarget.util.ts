import type { AgendaTarget } from '#ui/components/Agenda/Agenda.types';
import type { GridFocusPosition } from '#ui/components/Table/contexts/TableFocus/focus/actions/utils/resolveGridFocusKey.util';

import { findNearestIndex } from '#ui/components/Heatmap/utils/findNearestIndex.util';

type PickAgendaTargetArgs = {
  readonly current: AgendaTarget;
  readonly move: GridFocusPosition;
  readonly targets: readonly AgendaTarget[];
};

export const pickAgendaTarget = ({
  current,
  move,
  targets,
}: PickAgendaTargetArgs) => {
  if (move.columnIndex === current.columnIndex) {
    const inColumn = targets.filter(
      ({ columnIndex }) => columnIndex === current.columnIndex,
    );

    return inColumn.at(
      Math.min(Math.max(move.rowIndex, 0), inColumn.length - 1),
    );
  }

  const nearestColumn = findNearestIndex({
    current: current.columnIndex,
    indexes: targets.map(({ columnIndex }) => columnIndex),
    target: move.columnIndex,
  });
  const gap = ({ end, start }: AgendaTarget) =>
    Math.abs(Math.min(Math.max(current.start, start), end - 1) - current.start);

  return targets
    .filter(({ columnIndex }) => columnIndex === nearestColumn)
    .toSorted((a, b) => gap(a) - gap(b))
    .at(0);
};
