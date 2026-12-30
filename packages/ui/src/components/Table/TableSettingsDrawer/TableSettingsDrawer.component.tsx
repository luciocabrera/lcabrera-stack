import { SidePanel } from '#ui/components/SidePanel';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useResetTableSettingsPanelWidth,
  useSetTableSettingsPanelWidth,
  useSyncTableSettingsPanelWidth,
} from '../contexts/TableConfig/meta/actions';
import {
  useGetTableIsTableSettingsPinned,
  useGetTableSettingsPanelWidth,
} from '../contexts/TableConfig/meta/selectors';
import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '../contexts/TableData/data/selectors';
import { useCancelTableSettings } from './hooks/useCancelTableSettings.hook';
import { TableSettingsDrawerBody } from './TableSettingsDrawerBody/TableSettingsDrawerBody.component';
import { TableSettingsDrawerFooter } from './TableSettingsDrawerFooter/TableSettingsDrawerFooter.component';
import { TableSettingsDrawerHeader } from './TableSettingsDrawerHeader/TableSettingsDrawerHeader.component';

export const TableSettingsDrawer = () => {
  const translations = useTranslations();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const isPinned = useGetTableIsTableSettingsPinned();

  const isBusy = isLoading || isLoadingMore;
  const cancelTableSettings = useCancelTableSettings({ isBusy });
  const panelWidth = useGetTableSettingsPanelWidth();
  const resetPanelWidth = useResetTableSettingsPanelWidth();
  const setPanelWidth = useSetTableSettingsPanelWidth();
  const syncPanelWidth = useSyncTableSettingsPanelWidth();

  return (
    <SidePanel
      aria-label={translations.tableSettings.title}
      isOpen={true}
      isPinned={isPinned}
      isResizable
      onClose={cancelTableSettings}
      onWidthChange={setPanelWidth}
      onWidthCommit={syncPanelWidth}
      onWidthReset={resetPanelWidth}
      position='right'
      resizeLabel={translations.tableSettings.resize}
      size='md'
      {...(panelWidth !== undefined && { width: panelWidth })}
    >
      <TableSettingsDrawerHeader isBusy={isBusy} />
      <TableSettingsDrawerBody isBusy={isBusy} />
      <TableSettingsDrawerFooter isBusy={isBusy} />
    </SidePanel>
  );
};
