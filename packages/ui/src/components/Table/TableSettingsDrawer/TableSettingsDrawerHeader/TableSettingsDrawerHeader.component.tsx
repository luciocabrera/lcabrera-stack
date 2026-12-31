import { SettingsIcon } from '#ui/components/Icons';
import {
  SidePanelHeader,
  SidePanelHeaderToolbar,
  SidePanelTitle,
} from '#ui/components/SidePanel';
import { useSetTableIsTableSettingsPinned } from '#ui/components/Table/contexts/TableConfig/meta/actions';
import {
  useGetTableHasPinnedPanelRoom,
  useGetTableIsTableSettingsPinned,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { ICON_SIZE_LG } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableSettingsDrawerHeaderProps } from './TableSettingsDrawerHeader.types';

import { useCloseTableSettings } from '../hooks/useCloseTableSettings.hook';

export const TableSettingsDrawerHeader = ({
  isBusy = false,
}: TableSettingsDrawerHeaderProps) => {
  const translations = useTranslations();
  const closeTableSettings = useCloseTableSettings({ isBusy });
  const hasPinnedPanelRoom = useGetTableHasPinnedPanelRoom();
  const isPinned = useGetTableIsTableSettingsPinned();
  const setTableIsTableSettingsPinned = useSetTableIsTableSettingsPinned();

  const handleTogglePin = () => {
    if (isBusy) {
      return;
    }

    setTableIsTableSettingsPinned(!isPinned);
  };

  return (
    <SidePanelHeader
      actions={
        <SidePanelHeaderToolbar
          isBusy={isBusy}
          isPinned={isPinned}
          onClose={closeTableSettings}
          {...(hasPinnedPanelRoom && { onTogglePin: handleTogglePin })}
        />
      }
    >
      <SidePanelTitle icon={<SettingsIcon size={ICON_SIZE_LG} />}>
        {translations.tableSettings.title}
      </SidePanelTitle>
    </SidePanelHeader>
  );
};
