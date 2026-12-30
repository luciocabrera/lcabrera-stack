import * as stylex from '@stylexjs/stylex';
import { use, useEffect, useId, useRef } from 'react';

import { Button } from '#ui/components/Button';
import { Text } from '#ui/components/Text';
import {
  useSetGlobalTableSortSigns,
  useSetGlobalTableView,
} from '#ui/contexts/GlobalSettingsContext/actions';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableSettingsMenuPanelProps } from './TableSettingsMenuPanel.types';

import { useToogleTableIsTableSettingsOpen } from '../../contexts/TableConfig/meta/actions';
import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { useTableView } from '../../hooks/useTableView.hook';
import {
  TableActionsPopoverSeparator,
  tableActionsPopoverStyles,
} from '../../TableActionsPopover';
import { styles } from '../TableSettingsMenu.stylex';
import { TableSortSignsSwitch } from '../TableSortSignsSwitch/TableSortSignsSwitch.component';
import { TableViewOptions } from '../TableViewOptions/TableViewOptions.component';

export const TableSettingsMenuPanel = ({
  closeMenu,
  isPlaced,
}: TableSettingsMenuPanelProps) => {
  const { table } = useTranslations();
  const { features, quickActions, sortSignKey, viewMode, viewSwitchKey } = use(
    TablePresentationContext,
  );
  const panelRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const view = useTableView();
  const setView = useSetGlobalTableView();
  const setSortSigns = useSetGlobalTableSortSigns();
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
    <dialog
      aria-label={table.settings}
      open
      ref={panelRef}
      {...stylex.props(tableActionsPopoverStyles.menuActions, styles.panel)}
    >
      {viewSwitchKey !== undefined && quickActions.includes('view') && (
        <>
          <Text
            as='div'
            customStylex={styles.heading}
            id={headingId}
            size='sm'
            weight='semibold'
          >
            {table.viewMode}
          </Text>
          <TableViewOptions
            headingId={headingId}
            onChange={(picked) => {
              setView({
                key: viewSwitchKey,
                view: picked === viewMode ? undefined : picked,
              });
            }}
            view={view}
          />
          <TableActionsPopoverSeparator />
        </>
      )}
      {sortSignKey !== undefined && quickActions.includes('sortSigns') && (
        <>
          <TableSortSignsSwitch
            areShown={features.sortSign}
            onChange={(isShown) => {
              setSortSigns({ isShown, key: sortSignKey });
            }}
            view={view}
          />
          <TableActionsPopoverSeparator />
        </>
      )}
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
    </dialog>
  );
};
