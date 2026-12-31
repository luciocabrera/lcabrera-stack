import { use } from 'react';

import { Button } from '#ui/components/Button';
import { SettingsIcon } from '#ui/components/Icons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableActionsTriggerProps } from '../TableActionsPopover/TableActionsPopover.types';
import type { TableSettingsMenuProps } from './TableSettingsMenu.types';

import { useToogleTableIsTableSettingsOpen } from '../contexts/TableConfig/meta/actions';
import { useGetTableIsTableSettingsOpen } from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '../contexts/TableData/data/selectors';
import { useTableContainerRef } from '../contexts/TableWrapper';
import { useHasTableCards } from '../hooks';
import { TableActionsPopover } from '../TableActionsPopover';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { styles } from './TableSettingsMenu.stylex';
import { TableSettingsMenuPanel } from './TableSettingsMenuPanel/TableSettingsMenuPanel.component';
import { isPhoneWide } from './utils/isPhoneWide.service';

export const TableSettingsMenu = ({ customStylex }: TableSettingsMenuProps) => {
  const { table } = useTranslations();
  const { features, quickActions, viewSwitchKey } = use(
    TablePresentationContext,
  );
  const containerRef = useTableContainerRef();
  const hasCards = useHasTableCards();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const isSettingsOpen = useGetTableIsTableSettingsOpen();
  const toggleSettings = useToogleTableIsTableSettingsOpen();

  if (viewSwitchKey === undefined && !features.settings) return;

  const button = {
    'aria-label': table.settings,
    customStylex: styles.trigger,
    icon: <SettingsIcon size={16} />,
    isBusy: isLoading || isLoadingMore,
    size: 'mini',
    title: table.settings,
    variant: 'ghost',
  } as const;

  const isPlain = quickActions.length === 0;

  const renderTrigger = ({
    isExpanded,
    menuId,
    onClick,
    popoverTarget,
    triggerId,
  }: TableActionsTriggerProps) => (
    <Button
      {...button}
      aria-expanded={isPlain ? undefined : isExpanded}
      aria-haspopup='dialog'
      data-menu-id={menuId}
      data-table-settings
      id={triggerId}
      onClick={(event) => {
        const skipsMenu =
          isPlain ||
          isSettingsOpen ||
          (hasCards && isPhoneWide(containerRef.current));

        if (skipsMenu) {
          event.preventDefault();
          toggleSettings();
        } else onClick(event);
      }}
      popoverTarget={isPlain ? undefined : popoverTarget}
    />
  );

  return (
    <TableOwnControls>
      <TableActionsPopover
        ariaLabel={table.settings}
        customStylex={[
          styles.menu,
          hasCards && !features.settings && styles.nothingOnPhone,
          customStylex,
        ]}
        dialogLabel={table.settings}
        isEnabled={!isPlain}
        label={table.settings}
        renderTrigger={renderTrigger}
      >
        {({ closeMenu, isPlaced }) => (
          <TableSettingsMenuPanel closeMenu={closeMenu} isPlaced={isPlaced} />
        )}
      </TableActionsPopover>
    </TableOwnControls>
  );
};
