import { ActionButtons } from '#ui/components/ActionButtons';
import { EraserIcon, RefreshIcon } from '#ui/components/Icons';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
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
        actions={[
          {
            icon: <EraserIcon size={ICON_SIZE_MD} />,
            label: translations.common.clearAllSettings,
            onClick: clearAllSettings,
          },
          {
            icon: <RefreshIcon size={ICON_SIZE_MD} />,
            label: translations.common.resetAllSettings,
            onClick: resetAllSettings,
          },
        ]}
        customStylex={styles.buttonGroup}
        isBusy={isBusy}
      />
    </SidePanelSection>
  );
};
