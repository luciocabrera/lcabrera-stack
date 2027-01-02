import type { RefObject } from 'react';

import type { DraggableItem, DraggableMove } from '../DraggableList.types';

export type DraggableListItemProps = {
  readonly canMoveDown: boolean;
  readonly canMoveUp: boolean;
  readonly dragItemId: RefObject<string | undefined>;
  readonly isBusy: boolean;
  readonly item: DraggableItem;
  readonly onDragEnd: () => void;
  readonly onDragEnter: (itemId: string) => void;
  readonly onDragStart: (itemId: string) => void;
  readonly onMove: (move: DraggableMove) => void;
};
