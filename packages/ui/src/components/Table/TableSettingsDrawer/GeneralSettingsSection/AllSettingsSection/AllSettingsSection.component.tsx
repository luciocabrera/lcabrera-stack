import { ActionButtons } from '#ui/components/ActionButtons';
import { EraserIcon, RefreshIcon } from '#ui/components/Icons';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { AllSettingsSectionProps } from './AllSettingsSection.types';

import {
  useClearAllSettings,
  useResetTableSettings,
} from '../../TableDrawerContext/actions';
import { styles } from './AllSettingsSection.stylex';

export const AllSettingsSection = ({
  isBusy = false,
}: AllSettingsSectionProps) => {
  const labels = useLabels();
  const clearAllSettings = useClearAllSettings();
  const resetTableSettings = useResetTableSettings();

  return (
    <SidePanelSection>
      <SidePanelSectionHeader title={labels.common.allSettings} />
      <ActionButtons
        actions={[
          {
            icon: <EraserIcon size={ICON_SIZE_MD} />,
            label: labels.common.clearAllSettings,
            onClick: clearAllSettings,
          },
          {
            icon: <RefreshIcon size={ICON_SIZE_MD} />,
            label: labels.common.resetAllSettings,
            onClick: resetTableSettings,
          },
        ]}
        customStylex={[styles.buttonGroup, styles.generalSection]}
        isBusy={isBusy}
      />
    </SidePanelSection>
  );
};
