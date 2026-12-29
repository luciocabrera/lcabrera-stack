import * as stylex from '@stylexjs/stylex';
import { useEffect, useId, useRef } from 'react';

import {
  TableActionsPopoverSeparator,
  tableActionsPopoverStyles,
} from '#ui/components/Table/TableActionsPopover';

import type { TableRowActionsListProps } from './TableRowActionsList.types';

import { TableRowActionControl } from '../TableRowActionControl/TableRowActionControl.component';
import { styles } from '../TableRowActionsMenu.stylex';
import { moveMenuFocus } from '../utils/moveMenuFocus.service';

export const TableRowActionsList = ({
  actions,
  closeMenu,
  customActions,
  isPlaced,
}: TableRowActionsListProps) => {
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const hasIcons = actions.some(({ icon }) => icon !== undefined);

  useEffect(() => {
    if (isPlaced)
      listRef.current?.querySelector<HTMLElement>('a, button')?.focus();
  }, [isPlaced]);

  return (
    <div ref={listRef} {...stylex.props(tableActionsPopoverStyles.menuActions)}>
      {actions.map((action) => {
        const { disabledReason, icon, id } = action;
        const reasonId = `${listId}-${id}`;

        return (
          <div key={id}>
            <TableRowActionControl
              action={action}
              customStylex={[
                tableActionsPopoverStyles.menuItem,
                styles.menuItem,
              ]}
              icon={
                hasIcons && (
                  <span {...stylex.props(tableActionsPopoverStyles.menuIcon)}>
                    {icon}
                  </span>
                )
              }
              onActivate={closeMenu}
              onKeyDown={moveMenuFocus}
              reasonId={reasonId}
              size='mini'
              variant='ghost'
            />
            {disabledReason !== undefined && (
              <div
                id={reasonId}
                {...stylex.props(
                  styles.menuReason,
                  hasIcons && styles.menuReasonBesideIcon,
                )}
              >
                {disabledReason}
              </div>
            )}
          </div>
        );
      })}
      {Boolean(customActions) && (
        <>
          <TableActionsPopoverSeparator />
          <div {...stylex.props(styles.customActions)}>{customActions}</div>
        </>
      )}
    </div>
  );
};
