import { Button } from '#ui/components/Button';
import { ArrowDownIcon, ArrowUpIcon } from '#ui/components/Icons';
import { ICON_SIZE_SM } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { DraggableListMoveButtonProps } from './DraggableListMoveButton.types';

import { styles } from './DraggableListMoveButton.stylex';

export const DraggableListMoveButton = ({
  canMove,
  direction,
  isBusy,
  itemId,
  label,
  onMove,
}: DraggableListMoveButtonProps) => {
  const { common } = useTranslations();
  const isUp = direction === 'up';
  const name = isUp ? common.moveUp(label) : common.moveDown(label);
  const DirectionIcon = isUp ? ArrowUpIcon : ArrowDownIcon;

  const handleClick = () => {
    if (canMove) onMove({ direction, id: itemId });
  };

  return (
    <Button
      aria-disabled={!canMove}
      aria-label={name}
      customStylex={[styles.button, !canMove && styles.buttonAtEdge]}
      icon={<DirectionIcon size={ICON_SIZE_SM} />}
      isBusy={isBusy}
      isIconOnly
      onClick={handleClick}
      size='mini'
      title={name}
      variant='ghost'
    />
  );
};
