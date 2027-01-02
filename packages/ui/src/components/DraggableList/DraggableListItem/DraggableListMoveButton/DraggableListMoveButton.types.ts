import type { DraggableMove, MoveDirection } from '../../DraggableList.types';

export type DraggableListMoveButtonProps = {
  readonly canMove: boolean;
  readonly direction: MoveDirection;
  readonly isBusy: boolean;
  readonly itemId: string;
  readonly label: string;
  readonly onMove: (move: DraggableMove) => void;
};
