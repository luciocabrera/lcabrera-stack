import { ActionButtons } from '#ui/components/ActionButtons';
import { SidePanelFooter } from '#ui/components/SidePanel';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useAcceptChartSettings,
  useCancelChartSettings,
} from '../contexts/actions';

export const ChartSettingsDrawerFooter = () => {
  const { common } = useTranslations();
  const acceptChartSettings = useAcceptChartSettings();
  const cancelChartSettings = useCancelChartSettings();

  return (
    <SidePanelFooter>
      <ActionButtons
        actions={[
          {
            label: common.accept,
            onClick: acceptChartSettings,
            variant: 'primary',
          },
          { label: common.cancel, onClick: cancelChartSettings },
        ]}
      />
    </SidePanelFooter>
  );
};
