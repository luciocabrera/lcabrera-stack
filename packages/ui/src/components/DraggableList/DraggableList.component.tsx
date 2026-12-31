import * as stylex from '@stylexjs/stylex';

import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { DraggableListProps } from './DraggableList.types';

import { styles } from './DraggableList.stylex';
import { DraggableListItem } from './DraggableListItem/DraggableListItem.component';
import { useDraggableList } from './hooks';
import { moveItem } from './utils';

export const DraggableList = ({
  isBusy = false,
  items: initialItems,
  onOrderChange,
}: DraggableListProps) => {
  const { common } = useTranslations();
  const {
    dragItemId,
    handleDragEnd,
    handleDragEnter,
    handleDragStart,
    handleMove,
    items,
    moved,
  } = useDraggableList({
    initialItems,
    onOrderChange,
  });

  return (
    <>
      <ul {...stylex.props(styles.list)}>
        {items.map((item) => (
          <DraggableListItem
            canMoveDown={
              moveItem({ direction: 'down', id: item.id, items }) !== undefined
            }
            canMoveUp={
              moveItem({ direction: 'up', id: item.id, items }) !== undefined
            }
            dragItemId={dragItemId}
            isBusy={isBusy}
            item={item}
            key={item.id}
            onDragEnd={handleDragEnd}
            onDragEnter={handleDragEnter}
            onDragStart={handleDragStart}
            onMove={handleMove}
          />
        ))}
      </ul>
      <output {...stylex.props(accessibility.visuallyHidden)}>
        {moved?.name !== undefined &&
          common.movedTo({ ...moved, name: moved.name })}
      </output>
    </>
  );
};
