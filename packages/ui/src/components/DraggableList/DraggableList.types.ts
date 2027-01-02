import type { ReactNode } from 'react';

export type DraggableItem = {
  readonly content: ReactNode;
  /** Items sharing one value may not be split apart by a move. */
  readonly groupId?: string;
  readonly id: string;
  readonly isDraggable?: boolean;
  /** Names the item in its up and down buttons and when it moves; without it the item has no buttons. */
  readonly label?: string;
};

export type DraggableListProps = {
  readonly isBusy?: boolean;
  readonly items: readonly DraggableItem[];
  readonly onOrderChange?: (items: DraggableItem[]) => void;
};

export type DraggableMove = {
  readonly direction: MoveDirection;
  readonly id: string;
};

export type DraggableMoved = {
  readonly count: number;
  readonly name: string | undefined;
  readonly position: number;
};

export type MoveDirection = 'down' | 'up';

export type UseDraggableListProps = {
  readonly initialItems: readonly DraggableItem[];
  readonly onOrderChange?: (items: DraggableItem[]) => void;
};
