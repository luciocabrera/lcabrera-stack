import type { DraggableItem, DraggableMove } from '../DraggableList.types';

import { reorderItems } from './reorderItems.util';

type MoveItemArgs = DraggableMove & {
  readonly items: readonly DraggableItem[];
};

export const moveItem = ({ direction, id, items }: MoveItemArgs) => {
  const index = items.findIndex((item) => item.id === id);
  const passed =
    direction === 'up'
      ? items.slice(0, index).toReversed()
      : items.slice(index + 1);

  for (const { id: toId, isDraggable } of passed) {
    if (isDraggable === false) continue;

    const reordered = reorderItems({ fromId: id, items, toId });

    if (reordered !== undefined) return reordered;
  }

  return;
};
