import { SidePanel } from '#ui/components/SidePanel';
import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import {
  useResetTableSettingsPanelWidth,
  useSetTableSettingsPanelWidth,
  useSyncTableSettingsPanelWidth,
} from '#ui/components/Table/contexts/TableConfig/meta/actions';
import {
  useGetTableColumnSelectedKey,
  useGetTableIsColumnSettingsPinned,
  useGetTableSettingsPanelWidth,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '#ui/components/Table/contexts/TableData/data/selectors';
import { useTableWrapperRef } from '#ui/components/Table/contexts/TableWrapper';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { ColumnSettingsDrawerBody } from './ColumnSettingsDrawerBody/ColumnSettingsDrawerBody.component';
import { ColumnSettingsDrawerFooter } from './ColumnSettingsDrawerFooter/ColumnSettingsDrawerFooter.component';
import { ColumnSettingsDrawerHeader } from './ColumnSettingsDrawerHeader/ColumnSettingsDrawerHeader.component';
import { useCloseColumnSettings } from './hooks/useCloseColumnSettings.hook';

export const ColumnSettingsDrawer = () => {
  const translations = useTranslations();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const isPinned = useGetTableIsColumnSettingsPinned();
  const columnKey = useGetTableColumnSelectedKey<Record<string, unknown>>();
  const column = useGetNormalizedColumn<Record<string, unknown>>(columnKey);
  const isBusy = isLoading || isLoadingMore;
  const closeColumnSettings = useCloseColumnSettings({
    columnLabel: column.label,
    isBusy,
  });
  const wrapperRef = useTableWrapperRef();
  const panelWidth = useGetTableSettingsPanelWidth({ isPinned });
  const resetPanelWidth = useResetTableSettingsPanelWidth();
  const setPanelWidth = useSetTableSettingsPanelWidth();
  const syncPanelWidth = useSyncTableSettingsPanelWidth();

  return (
    <SidePanel
      aria-label={column.label}
      isOpen={true}
      isPinned={isPinned}
      isResizable
      onClose={closeColumnSettings}
      onWidthChange={setPanelWidth}
      onWidthCommit={syncPanelWidth}
      onWidthReset={resetPanelWidth}
      portalContainer={wrapperRef}
      position='right'
      resizeLabel={translations.columnSettings.resize}
      size='md'
      {...(panelWidth !== undefined && { width: panelWidth })}
    >
      <ColumnSettingsDrawerHeader />
      <ColumnSettingsDrawerBody />
      <ColumnSettingsDrawerFooter />
    </SidePanel>
  );
};
