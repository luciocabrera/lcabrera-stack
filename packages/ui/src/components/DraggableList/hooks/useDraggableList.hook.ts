import { useRef, useState } from 'react';

import type {
  DraggableItem,
  DraggableMove,
  DraggableMoved,
  UseDraggableListProps,
} from '../DraggableList.types';

import { moveItem, reorderItems } from '../utils';

export const useDraggableList = ({
  initialItems,
  onOrderChange,
}: UseDraggableListProps) => {
  const [items, setItems] = useState<DraggableItem[]>([...initialItems]);
  const [prevInitialItems, setPrevInitialItems] = useState(initialItems);
  const [moved, setMoved] = useState<DraggableMoved>();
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
    setMoved(undefined);
    commitOrder(reorderItems({ fromId, items, toId }));
  };

  const handleMove = ({ direction, id }: DraggableMove) => {
    const reordered = moveItem({ direction, id, items });

    if (reordered === undefined) return;

    const index = reordered.findIndex((item) => item.id === id);

    setMoved({
      count: reordered.length,
      name: reordered[index]?.label,
      position: index + 1,
    });
    commitOrder(reordered);
  };

  return {
    dragItemId,
    handleDragEnd,
    handleDragEnter,
    handleDragStart,
    handleMove,
    items,
    moved,
  };
};
