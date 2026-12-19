import { ActionButtons } from '#ui/components/ActionButtons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from '../Settings.stylex';
import {
  useAcceptSettingsDraft,
  useCancelSettingsDraft,
} from '../SettingsDraftContext/actions';
import { useGetSettingsDraftChanges } from '../SettingsDraftContext/selectors';

export const SettingsActions = () => {
  const { common } = useTranslations();
  const { hasChanges } = useGetSettingsDraftChanges();
  const acceptSettingsDraft = useAcceptSettingsDraft();
  const cancelSettingsDraft = useCancelSettingsDraft();

  return (
    <ActionButtons
      actions={[
        {
          isDisabled: !hasChanges,
          label: common.accept,
          onClick: acceptSettingsDraft,
        },
        {
          label: common.cancel,
          onClick: cancelSettingsDraft,
          variant: 'outline',
        },
      ]}
      customStylex={styles.actions}
    />
  );
};
