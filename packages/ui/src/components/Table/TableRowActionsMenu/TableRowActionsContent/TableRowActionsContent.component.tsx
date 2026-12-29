import { TableActionsPopover } from '#ui/components/Table/TableActionsPopover';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableRowActionsContentProps } from './TableRowActionsContent.types';

import { TableRowActionButton } from '../TableRowActionButton/TableRowActionButton.component';
import { TableRowActionsList } from '../TableRowActionsList/TableRowActionsList.component';
import { styles } from '../TableRowActionsMenu.stylex';

export const TableRowActionsContent = ({
  actions,
  customActions,
  isAlwaysMenu = false,
  isLoadingState,
  layout,
  rowLabel,
}: TableRowActionsContentProps) => {
  const { table } = useTranslations();
  const visible = actions.filter(({ isHidden }) => isHidden !== true);
  const [first, ...others] = visible;

  if (!customActions && !isAlwaysMenu) {
    if (first === undefined) return;

    if (others.length === 0) {
      return (
        <TableRowActionButton
          action={first}
          isLoadingState={isLoadingState}
          layout={layout}
          rowLabel={rowLabel}
        />
      );
    }
  }

  const name =
    rowLabel === '' ? table.rowActions : table.rowActionsFor(rowLabel);

  return (
    <TableActionsPopover
      ariaLabel={name}
      isDisabled={isLoadingState}
      label={name}
      triggerStylex={styles.menuTrigger}
    >
      {({ closeMenu, isPlaced }) => (
        <TableRowActionsList
          actions={visible}
          closeMenu={closeMenu}
          customActions={customActions}
          isPlaced={isPlaced}
        />
      )}
    </TableActionsPopover>
  );
};
