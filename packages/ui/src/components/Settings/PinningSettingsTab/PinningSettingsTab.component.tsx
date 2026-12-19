import * as stylex from '@stylexjs/stylex';

import {
  ORDER_CONFLICT_PREFERENCE_OPTIONS,
  PIN_CONFLICT_PREFERENCE_OPTIONS,
  PIN_SIDE_PREFERENCE_OPTIONS,
  UNPIN_CONFLICT_PREFERENCE_OPTIONS,
} from '#ui/constants/pinningPreferences.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { withOptionTranslations } from '#ui/utils/withOptionTranslations.util';

import type { SettingsDraft } from '../Settings.types';

import { styles } from '../Settings.stylex';
import { useSetSettingsDraftField } from '../SettingsDraftContext/actions';
import { useGetSettingsDraft } from '../SettingsDraftContext/selectors';
import { SettingsOptionSection } from '../SettingsOptionSection';

export const PinningSettingsTab = () => {
  const translations = useTranslations();
  const { alwaysAskOptions, settingsPage } = translations;
  const draft = useGetSettingsDraft();
  const setSettingsDraftField = useSetSettingsDraftField();

  const handlePinSideChange = (value: SettingsDraft['pinSide']) => {
    setSettingsDraftField({ key: 'pinSide', value });
  };

  const handleOrderConflictChange = (
    value: SettingsDraft['orderConflictResolution'],
  ) => {
    setSettingsDraftField({ key: 'orderConflictResolution', value });
  };

  const handlePinConflictChange = (
    value: SettingsDraft['pinConflictResolution'],
  ) => {
    setSettingsDraftField({ key: 'pinConflictResolution', value });
  };

  const handleUnpinConflictChange = (
    value: SettingsDraft['unpinConflictResolution'],
  ) => {
    setSettingsDraftField({ key: 'unpinConflictResolution', value });
  };

  return (
    <div {...stylex.props(styles.tabSections)}>
      <SettingsOptionSection
        description={settingsPage.pinSideHint}
        name='settings-pin-side-preference'
        onChange={handlePinSideChange}
        options={withOptionTranslations({
          options: PIN_SIDE_PREFERENCE_OPTIONS,
          translations: {
            ...translations.pinSideOptions,
            'always-ask': alwaysAskOptions.pinSide,
          },
        })}
        title={settingsPage.pinSide}
        value={draft.pinSide}
      />

      <SettingsOptionSection
        description={settingsPage.orderConflictHint}
        name='settings-order-conflict-preference'
        onChange={handleOrderConflictChange}
        options={withOptionTranslations({
          options: ORDER_CONFLICT_PREFERENCE_OPTIONS,
          translations: {
            ...translations.orderConflictOptions,
            'always-ask': alwaysAskOptions.order,
          },
        })}
        title={settingsPage.orderConflict}
        value={draft.orderConflictResolution}
      />

      <SettingsOptionSection
        description={settingsPage.pinConflictHint}
        name='settings-pin-conflict-preference'
        onChange={handlePinConflictChange}
        options={withOptionTranslations({
          options: PIN_CONFLICT_PREFERENCE_OPTIONS,
          translations: {
            ...translations.pinConflictOptions,
            'always-ask': alwaysAskOptions.pin,
          },
        })}
        title={settingsPage.pinConflict}
        value={draft.pinConflictResolution}
      />

      <SettingsOptionSection
        description={settingsPage.unpinConflictHint}
        name='settings-unpin-conflict-preference'
        onChange={handleUnpinConflictChange}
        options={withOptionTranslations({
          options: UNPIN_CONFLICT_PREFERENCE_OPTIONS,
          translations: {
            ...translations.unpinConflictOptions,
            'always-ask': alwaysAskOptions.unpin,
          },
        })}
        title={settingsPage.unpinConflict}
        value={draft.unpinConflictResolution}
      />
    </div>
  );
};
