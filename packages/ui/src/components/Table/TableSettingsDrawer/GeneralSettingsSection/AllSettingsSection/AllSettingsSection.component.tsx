import { ActionButtons } from '#ui/components/ActionButtons';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { getAllSettingsActions } from '#ui/components/Table/shared/getAllSettingsActions.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { AllSettingsSectionProps } from './AllSettingsSection.types';

import {
  useClearAllSettings,
  useResetSorting,
  useResetTableSettings,
} from '../../TableDrawerContext/actions';
import { styles } from './AllSettingsSection.stylex';

export const AllSettingsSection = ({
  isBusy = false,
}: AllSettingsSectionProps) => {
  const translations = useTranslations();
  const clearAllSettings = useClearAllSettings();
  const resetSorting = useResetSorting();
  const resetTableSettings = useResetTableSettings();

  const handleReset = () => {
    resetTableSettings();
    resetSorting();
  };

  return (
    <SidePanelSection>
      <SidePanelSectionHeader title={translations.common.allSettings} />
      <ActionButtons
        actions={getAllSettingsActions({
          onClear: clearAllSettings,
          onReset: handleReset,
          translations: translations.common,
        })}
        customStylex={[styles.buttonGroup, styles.generalSection]}
        isBusy={isBusy}
      />
    </SidePanelSection>
  );
};
