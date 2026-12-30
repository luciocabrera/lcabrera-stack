import { useRef, useState } from 'react';

import type {
  DraggableItem,
  DraggableMove,
  UseDraggableListProps,
} from '../DraggableList.types';

import { moveItem, reorderItems } from '../utils';

export const useDraggableList = ({
  initialItems,
  onOrderChange,
}: UseDraggableListProps) => {
  const [items, setItems] = useState<DraggableItem[]>([...initialItems]);
  const [prevInitialItems, setPrevInitialItems] = useState(initialItems);
  const [movedItemId, setMovedItemId] = useState<string>();
  const dragItemId = useRef<string | undefined>(undefined);
  const dragOverItemId = useRef<string | undefined>(undefined);

  if (prevInitialItems !== initialItems) {
    setPrevInitialItems(initialItems);
    setItems([...initialItems]);
  }

  const commitOrder = (reordered: DraggableItem[] | undefined) => {
    if (reordered === undefined) return;

    setItems(reordered);
    onOrderChange?.(reordered);
  };

  const handleDragStart = (id: string) => {
    dragItemId.current = id;
  };

  const handleDragEnter = (id: string) => {
    dragOverItemId.current = id;
  };

  const handleDragEnd = () => {
    const fromId = dragItemId.current;
    const toId = dragOverItemId.current;

    dragItemId.current = undefined;
    dragOverItemId.current = undefined;
    commitOrder(reorderItems({ fromId, items, toId }));
  };

  const handleMove = ({ direction, id }: DraggableMove) => {
    setMovedItemId(id);
    commitOrder(moveItem({ direction, id, items }));
  };

  return {
    dragItemId,
    handleDragEnd,
    handleDragEnter,
    handleDragStart,
    handleMove,
    items,
    movedItemId,
  };
};
