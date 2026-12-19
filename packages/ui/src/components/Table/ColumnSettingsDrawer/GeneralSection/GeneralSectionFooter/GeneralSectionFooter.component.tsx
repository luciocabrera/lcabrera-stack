import { ActionButtons } from '#ui/components/ActionButtons';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { getAllSettingsActions } from '#ui/components/Table/shared/getAllSettingsActions.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { GeneralSectionFooterProps } from './GeneralSectionFooter.types';

import {
  useClearAllColumnDrawerSettings,
  useResetAllColumnDrawerSettings,
} from '../../ColumnDrawerContext/actions';
import { styles } from './GeneralSectionFooter.stylex';

export const GeneralSectionFooter = ({
  isBusy = false,
}: GeneralSectionFooterProps) => {
  const translations = useTranslations();
  const clearAllSettings = useClearAllColumnDrawerSettings();
  const resetAllSettings = useResetAllColumnDrawerSettings();

  return (
    <SidePanelSection>
      <SidePanelSectionHeader title={translations.common.allSettings} />
      <ActionButtons
        actions={getAllSettingsActions({
          onClear: clearAllSettings,
          onReset: resetAllSettings,
          translations: translations.common,
        })}
        customStylex={styles.buttonGroup}
        isBusy={isBusy}
      />
    </SidePanelSection>
  );
};
