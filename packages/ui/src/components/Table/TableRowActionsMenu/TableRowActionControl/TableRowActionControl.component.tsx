import { Button } from '#ui/components/Button';
import { NavLink } from '#ui/components/NavLink';

import type { TableRowActionControlProps } from './TableRowActionControl.types';

import { styles } from '../TableRowActionsMenu.stylex';

export const TableRowActionControl = ({
  action,
  ariaLabel,
  customStylex,
  icon,
  isLoadingState = false,
  onActivate,
  onKeyDown,
  reasonId,
  size,
  tooltipContent,
  variant,
}: TableRowActionControlProps) => {
  const { disabledReason, isDanger = false, label, onSelect, to } = action;
  const isUnavailable = disabledReason !== undefined;
  const shared = {
    'aria-label': ariaLabel,
    children: label,
    customStylex: [
      customStylex,
      isDanger && styles.danger,
      isUnavailable && styles.unavailable,
    ],
    icon,
    onKeyDown,
    orientation: 'horizontal',
    size,
    tooltipContent,
    variant,
  } as const;

  if (to !== undefined && !isUnavailable && !isLoadingState) {
    return (
      <NavLink {...shared} isActive={false} onClick={onActivate} to={to} />
    );
  }

  return (
    <Button
      {...shared}
      aria-describedby={isUnavailable ? reasonId : undefined}
      aria-disabled={isUnavailable || undefined}
      isDisabled={isLoadingState}
      onClick={() => {
        if (isUnavailable) return;

        onActivate?.();
        onSelect?.();
      }}
    />
  );
};
