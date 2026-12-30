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
    movedItemId,
  } = useDraggableList({
    initialItems,
    onOrderChange,
  });
  const movedIndex = items.findIndex((item) => item.id === movedItemId);
  const movedLabel = items[movedIndex]?.label;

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
      <span role='status' {...stylex.props(accessibility.visuallyHidden)}>
        {movedLabel !== undefined &&
          common.movedTo({
            count: items.length,
            name: movedLabel,
            position: movedIndex + 1,
          })}
      </span>
    </>
  );
};
