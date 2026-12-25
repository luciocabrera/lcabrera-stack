import type { AgendaTarget } from '#ui/components/Agenda/Agenda.types';
import type { GridFocusPosition } from '#ui/components/Table/contexts/TableFocus/focus/actions/utils/resolveGridFocusKey.util';

import { findNearestIndex } from '#ui/components/Heatmap/utils/findNearestIndex.util';

type PickAgendaTargetArgs = {
  readonly corner: number | undefined;
  readonly current: AgendaTarget;
  readonly move: GridFocusPosition;
  readonly targets: readonly AgendaTarget[];
};

export const pickAgendaTarget = ({
  corner,
  current,
  move,
  targets,
}: PickAgendaTargetArgs) => {
  if (corner !== undefined) return targets.at(corner);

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
  const candidates = targets.filter(
    ({ columnIndex }) => columnIndex === nearestColumn,
  );
  const distance = ({ start }: AgendaTarget) => Math.abs(start - current.start);

  return (
    candidates.find(
      ({ end, start }) => start <= current.start && end > current.start,
    ) ?? candidates.toSorted((a, b) => distance(a) - distance(b)).at(0)
  );
};
