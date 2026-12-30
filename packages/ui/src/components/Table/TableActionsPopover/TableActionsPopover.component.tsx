import type { MouseEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { useTableContainerRef } from '#ui/components/Table/contexts/TableWrapper';
import { TableActionButton } from '#ui/components/Table/TableActionButton';
import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';

import type { TableActionsPopoverProps } from './TableActionsPopover.types';

import { styles } from './TableActionsPopover.stylex';
import { useTableActionsPopoverPosition } from './useTableActionsPopoverPosition.hook';

export const TableActionsPopover = ({
  ariaLabel,
  children,
  customStylex,
  dialogLabel,
  isDisabled = false,
  isEnabled = true,
  label,
  renderTrigger,
  triggerStylex,
}: TableActionsPopoverProps) => {
  const containerRef = useTableContainerRef();
  const menuId = useId().replaceAll(':', '');
  const triggerId = `${menuId}-trigger`;

  const {
    closeMenu,
    handlePopoverToggle,
    handleToggleMenu,
    isMenuOpen,
    menuPosition,
    menuRef,
  } = useTableActionsPopoverPosition({
    containerRef,
    isEnabled,
    triggerId,
  });

  const triggerProps = {
    isExpanded: isMenuOpen,
    menuId,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      handleToggleMenu();
    },
    popoverTarget: menuId,
    triggerId,
  };

  const menuProps = {
    children:
      isMenuOpen &&
      children({ closeMenu, isPlaced: menuPosition !== undefined }),
    id: menuId,
    onToggle: handlePopoverToggle,
    popover: 'auto',
    ref: (element: HTMLElement | null) => {
      menuRef.current = element;
    },
    tabIndex: -1,
    ...stylex.props(
      surfaceStyles.glassPanel,
      styles.menu,
      menuPosition
        ? styles.menuPosition(menuPosition.left, menuPosition.top)
        : styles.menuHidden,
    ),
  } as const;

  return (
    <div {...stylex.props(styles.trigger, customStylex)}>
      {renderTrigger === undefined ? (
        <TableActionButton
          {...triggerProps}
          ariaLabel={ariaLabel}
          customStylex={triggerStylex}
          isDisabled={isDisabled}
          label={label}
        />
      ) : (
        renderTrigger(triggerProps)
      )}
      {dialogLabel === undefined ? (
        <div {...menuProps} />
      ) : (
        <dialog {...menuProps} aria-label={dialogLabel} />
      )}
    </div>
  );
};
