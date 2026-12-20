import * as stylex from '@stylexjs/stylex';

import {
  NAVIGATION_COLLAPSED_PREFERENCE_OPTIONS,
  NAVIGATION_SIZE_PREFERENCE_OPTIONS,
} from '#ui/constants/globalSettings.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { withOptionTranslations } from '#ui/utils/withOptionTranslations.util';

import type { SettingsDraft } from '../Settings.types';

import { styles } from '../Settings.stylex';
import { useSetSettingsDraftField } from '../SettingsDraftContext/actions';
import { useGetSettingsDraft } from '../SettingsDraftContext/selectors';
import { SettingsOptionSection } from '../SettingsOptionSection';

export const NavigationSettingsTab = () => {
  const { navigationSizeOptions, navigationStartOptions, settingsPage } =
    useTranslations();
  const draft = useGetSettingsDraft();
  const setSettingsDraftField = useSetSettingsDraftField();

  const handleNavigationSizeChange = (
    value: SettingsDraft['navigationSize'],
  ) => {
    setSettingsDraftField({ key: 'navigationSize', value });
  };

  const handleNavigationCollapsedChange = (
    value: SettingsDraft['navigationCollapsed'],
  ) => {
    setSettingsDraftField({ key: 'navigationCollapsed', value });
  };

  return (
    <div {...stylex.props(styles.tabSections)}>
      <SettingsOptionSection
        description={settingsPage.navigationSizeHint}
        name='settings-navigation-size-preference'
        onChange={handleNavigationSizeChange}
        options={withOptionTranslations({
          options: NAVIGATION_SIZE_PREFERENCE_OPTIONS,
          translations: navigationSizeOptions,
        })}
        title={settingsPage.navigationSize}
        value={draft.navigationSize}
      />

      <SettingsOptionSection
        description={settingsPage.navigationStartHint}
        name='settings-navigation-collapsed-preference'
        onChange={handleNavigationCollapsedChange}
        options={withOptionTranslations({
          options: NAVIGATION_COLLAPSED_PREFERENCE_OPTIONS,
          translations: navigationStartOptions,
        })}
        title={settingsPage.navigationStart}
        value={draft.navigationCollapsed}
      />
    </div>
  );
};
