import type { DraggableItem } from '../DraggableList.types';

import { countFragmentedGroups } from './countFragmentedGroups.util';

type ReorderItemsArgs = {
  readonly fromId: string | undefined;
  readonly items: readonly DraggableItem[];
  readonly toId: string | undefined;
};

export const reorderItems = ({ fromId, items, toId }: ReorderItemsArgs) => {
  const moved = items.find((item) => item.id === fromId);
  const toIndex = items.findIndex((item) => item.id === toId);

  if (moved === undefined || toIndex === -1 || fromId === toId) return;

  const reordered = items
    .filter((item) => item !== moved)
    .toSpliced(toIndex, 0, moved);

  return countFragmentedGroups(reordered) > countFragmentedGroups(items)
    ? undefined
    : reordered;
};
