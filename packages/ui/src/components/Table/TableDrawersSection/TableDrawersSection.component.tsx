import { use } from 'react';

import { TableSettingsDrawer } from '#ui/components/Table/TableSettingsDrawer';
import { TableDrawerProvider } from '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/TableDrawerContext.provider';

import { ColumnSettingsDrawer } from '../ColumnSettingsDrawer';
import { ColumnDrawerProvider } from '../ColumnSettingsDrawer/ColumnDrawerContext/ColumnDrawerContext.provider';
import {
  useGetTableColumnSelectedKey,
  useGetTableDrawersSyncNonce,
  useGetTableIsColumnSettingsOpen,
  useGetTableIsTableSettingsOpen,
} from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { useMeasurePinnedPanelRoom } from './useMeasurePinnedPanelRoom.hook';
import { useReturnSettingsFocus } from './useReturnSettingsFocus.hook';

export const TableDrawersSection = () => {
  const isColumnSettingsOpen = useGetTableIsColumnSettingsOpen();
  const isTableSettingsOpen = useGetTableIsTableSettingsOpen();
  const columnKey = useGetTableColumnSelectedKey();
  const drawersSyncNonce = useGetTableDrawersSyncNonce();
  const { features, viewSwitchKey } = use(TablePresentationContext);

  useMeasurePinnedPanelRoom();
  useReturnSettingsFocus();

  if (viewSwitchKey === undefined && !features.settings) return;

  if (isColumnSettingsOpen && columnKey)
    return (
      <TableOwnControls>
        <ColumnDrawerProvider key={`${columnKey}-${drawersSyncNonce}`}>
          <ColumnSettingsDrawer />
        </ColumnDrawerProvider>
      </TableOwnControls>
    );
  if (isTableSettingsOpen)
    return (
      <TableOwnControls>
        <TableDrawerProvider key={`table-${drawersSyncNonce}`}>
          <TableSettingsDrawer />
        </TableDrawerProvider>
      </TableOwnControls>
    );
};
