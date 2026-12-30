import { Button } from '#ui/components/Button';
import { MoreVerticalIcon } from '#ui/components/Icons';

import type { TableActionButtonProps } from './TableActionButton.types';

export const TableActionButton = ({
  ariaLabel,
  customStylex,
  isDisabled = false,
  isExpanded,
  label,
  menuId,
  onClick,
  popoverTarget,
  triggerId,
}: TableActionButtonProps) => {
  return (
    <Button
      aria-expanded={isExpanded}
      aria-label={ariaLabel}
      customStylex={customStylex}
      data-menu-id={menuId}
      icon={<MoreVerticalIcon size={14} />}
      id={triggerId}
      isDisabled={isDisabled}
      onClick={onClick}
      popoverTarget={popoverTarget}
      size='embedded'
      variant='ghost'
    >
      {label}
    </Button>
  );
};
