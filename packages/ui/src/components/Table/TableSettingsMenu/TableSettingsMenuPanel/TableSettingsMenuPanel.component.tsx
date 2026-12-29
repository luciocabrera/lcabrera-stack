import * as stylex from '@stylexjs/stylex';
import { use, useEffect, useId, useRef } from 'react';

import { Button } from '#ui/components/Button';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableSettingsMenuPanelProps } from './TableSettingsMenuPanel.types';

import { useToogleTableIsTableSettingsOpen } from '../../contexts/TableConfig/meta/actions';
import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import {
  TableActionsPopoverSeparator,
  tableActionsPopoverStyles,
} from '../../TableActionsPopover';
import { TableSortSignsSwitch } from '../TableSortSignsSwitch/TableSortSignsSwitch.component';
import { TableViewOptions } from '../TableViewOptions/TableViewOptions.component';

export const TableSettingsMenuPanel = ({
  closeMenu,
  isPlaced,
}: TableSettingsMenuPanelProps) => {
  const { table } = useTranslations();
  const { features, sortSignKey, viewSwitchKey } = use(
    TablePresentationContext,
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const toggleSettings = useToogleTableIsTableSettingsOpen();

  useEffect(() => {
    if (!isPlaced) return;

    const panel = panelRef.current;
    const choice =
      panel?.querySelector<HTMLElement>('input:checked') ??
      panel?.querySelector<HTMLElement>('input');

    choice?.focus();
  }, [isPlaced]);

  return (
    <div
      aria-label={table.settings}
      ref={panelRef}
      role='dialog'
      {...stylex.props(tableActionsPopoverStyles.menuActions)}
    >
      {viewSwitchKey !== undefined && (
        <TableViewOptions headingId={headingId} viewSwitchKey={viewSwitchKey} />
      )}
      {viewSwitchKey !== undefined && sortSignKey !== undefined && (
        <TableActionsPopoverSeparator />
      )}
      {sortSignKey !== undefined && (
        <TableSortSignsSwitch sortSignKey={sortSignKey} />
      )}
      {Boolean(features.settings) && (
        <>
          <TableActionsPopoverSeparator />
          <Button
            customStylex={tableActionsPopoverStyles.menuItem}
            onClick={() => {
              closeMenu();
              toggleSettings();
            }}
            size='mini'
            variant='ghost'
          >
            {table.allSettings}
          </Button>
        </>
      )}
    </div>
  );
};
