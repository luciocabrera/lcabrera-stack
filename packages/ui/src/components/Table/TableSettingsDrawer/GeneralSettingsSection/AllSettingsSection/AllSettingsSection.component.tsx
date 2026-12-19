import { ActionButtons } from '#ui/components/ActionButtons';
import { EraserIcon, RefreshIcon } from '#ui/components/Icons';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { AllSettingsSectionProps } from './AllSettingsSection.types';

import {
  useClearAllSettings,
  useResetTableSettings,
} from '../../TableDrawerContext/actions';
import { styles } from './AllSettingsSection.stylex';

export const AllSettingsSection = ({
  isBusy = false,
}: AllSettingsSectionProps) => {
  const translations = useTranslations();
  const clearAllSettings = useClearAllSettings();
  const resetTableSettings = useResetTableSettings();

  return (
    <SidePanelSection>
      <SidePanelSectionHeader title={translations.common.allSettings} />
      <ActionButtons
        actions={[
          {
            icon: <EraserIcon size={ICON_SIZE_MD} />,
            label: translations.common.clearAllSettings,
            onClick: clearAllSettings,
          },
          {
            icon: <RefreshIcon size={ICON_SIZE_MD} />,
            label: translations.common.resetAllSettings,
            onClick: resetTableSettings,
          },
        ]}
        customStylex={[styles.buttonGroup, styles.generalSection]}
        isBusy={isBusy}
      />
    </SidePanelSection>
  );
};
