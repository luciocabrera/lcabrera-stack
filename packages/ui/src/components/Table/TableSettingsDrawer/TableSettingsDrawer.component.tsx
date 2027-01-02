import { use } from 'react';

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
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '../contexts/TableData/data/selectors';
import { useCloseTableSettings } from './hooks/useCloseTableSettings.hook';
import { TableChoicesFooter } from './TableChoicesFooter/TableChoicesFooter.component';
import { TableSettingsDrawerBody } from './TableSettingsDrawerBody/TableSettingsDrawerBody.component';
import { TableSettingsDrawerFooter } from './TableSettingsDrawerFooter/TableSettingsDrawerFooter.component';
import { TableSettingsDrawerHeader } from './TableSettingsDrawerHeader/TableSettingsDrawerHeader.component';

export const TableSettingsDrawer = () => {
  const translations = useTranslations();
  const { offeredActions, quickFiltersKey } = use(TablePresentationContext);
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const isPinned = useGetTableIsTableSettingsPinned();

  const Footer =
    quickFiltersKey === undefined && offeredActions.length === 0
      ? TableSettingsDrawerFooter
      : TableChoicesFooter;
  const isBusy = isLoading || isLoadingMore;
  const closeTableSettings = useCloseTableSettings({ isBusy });
  const panelWidth = useGetTableSettingsPanelWidth({ isPinned });
  const resetPanelWidth = useResetTableSettingsPanelWidth();
  const setPanelWidth = useSetTableSettingsPanelWidth();
  const syncPanelWidth = useSyncTableSettingsPanelWidth();

  return (
    <SidePanel
      aria-label={translations.tableSettings.title}
      isOpen={true}
      isPinned={isPinned}
      isResizable
      onClose={closeTableSettings}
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
      <Footer isBusy={isBusy} />
    </SidePanel>
  );
};
