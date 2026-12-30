import * as stylex from '@stylexjs/stylex';

import type { DraggableListItemProps } from './DraggableListItem.types';

import { busyStyles, styles } from './DraggableListItem.stylex';
import { DraggableListMoveButton } from './DraggableListMoveButton/DraggableListMoveButton.component';
import { handleDragOver } from './utils';

export const DraggableListItem = ({
  canMoveDown,
  canMoveUp,
  dragItemId,
  isBusy,
  item,
  onDragEnd,
  onDragEnter,
  onDragStart,
  onMove,
}: DraggableListItemProps) => {
  const isDragging = dragItemId.current === item.id;

  const isDragOver =
    dragItemId.current !== undefined && dragItemId.current !== item.id;

  const canDrag = item.isDraggable !== false;
  const isDragEnabled = canDrag && !isBusy;

  const handleDragEnter = () => {
    onDragEnter(item.id);
  };

  const handleDragStart = () => {
    onDragStart(item.id);
  };

  return (
    <li
      {...stylex.props(
        styles.item,
        isDragging && styles.itemDragging,
        isDragOver && styles.itemDragOver,
        !canDrag && styles.itemNotDraggable,
        item.label !== undefined && styles.itemWithMoveButtons,
      )}
      draggable={isDragEnabled}
      onDragEnd={isDragEnabled ? onDragEnd : undefined}
      onDragEnter={isDragEnabled ? handleDragEnter : undefined}
      onDragOver={isDragEnabled ? handleDragOver : undefined}
      onDragStart={isDragEnabled ? handleDragStart : undefined}
    >
      {Boolean(isBusy) && (
        <div {...stylex.props(busyStyles.overlay)}>
          <div {...stylex.props(busyStyles.wave)} />
        </div>
      )}
      {canDrag && (
        <span
          aria-hidden='true'
          data-testid='drag-handle'
          {...stylex.props(styles.dragHandle)}
        >
          ≡
        </span>
      )}
      <div {...stylex.props(styles.content)}>{item.content}</div>
      {item.label !== undefined && (
        <span {...stylex.props(styles.moveButtons)}>
          {canDrag && (
            <>
              <DraggableListMoveButton
                canMove={canMoveUp}
                direction='up'
                isBusy={isBusy}
                itemId={item.id}
                label={item.label}
                onMove={onMove}
              />
              <DraggableListMoveButton
                canMove={canMoveDown}
                direction='down'
                isBusy={isBusy}
                itemId={item.id}
                label={item.label}
                onMove={onMove}
              />
            </>
          )}
        </span>
      )}
    </li>
  );
};
