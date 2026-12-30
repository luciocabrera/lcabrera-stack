import { SidePanel } from '#ui/components/SidePanel';

import { ChartSettingsDrawerBody } from '../ChartSettingsDrawerBody/ChartSettingsDrawerBody.component';
import { ChartSettingsDrawerFooter } from '../ChartSettingsDrawerFooter/ChartSettingsDrawerFooter.component';
import { ChartSettingsDrawerHeader } from '../ChartSettingsDrawerHeader/ChartSettingsDrawerHeader.component';
import { useCancelChartSettings } from '../contexts/actions';
import {
  useGetChartSettingsLabel,
  useGetIsChartSettingsOpen,
  useGetIsChartSettingsPinned,
} from '../contexts/selectors';

export const ChartSettingsDrawer = () => {
  const cancelChartSettings = useCancelChartSettings();
  const isOpen = useGetIsChartSettingsOpen();
  const isPinned = useGetIsChartSettingsPinned();
  const label = useGetChartSettingsLabel();

  if (!isOpen) return;

  return (
    <SidePanel
      aria-label={label}
      isOpen
      isPinned={isPinned}
      onClose={cancelChartSettings}
      position='right'
      size='sm'
    >
      <ChartSettingsDrawerHeader />
      <ChartSettingsDrawerBody />
      <ChartSettingsDrawerFooter />
    </SidePanel>
  );
};
