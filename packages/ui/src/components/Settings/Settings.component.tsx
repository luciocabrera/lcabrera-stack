import * as stylex from '@stylexjs/stylex';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from './Settings.stylex';
import { SettingsActions } from './SettingsActions/SettingsActions.component';
import { SettingsDraftProvider } from './SettingsDraftContext/SettingsDraftContext.provider';
import { SettingsTabs } from './SettingsTabs/SettingsTabs.component';

export const Settings = () => {
  const { settingsPage } = useTranslations();
  return (
    <SettingsDraftProvider>
      <div {...stylex.props(styles.container)}>
        <h1 {...stylex.props(styles.title)}>{settingsPage.title}</h1>
        <p {...stylex.props(styles.description)}>{settingsPage.description}</p>

        <SettingsTabs />

        <SettingsActions />
      </div>
    </SettingsDraftProvider>
  );
};
