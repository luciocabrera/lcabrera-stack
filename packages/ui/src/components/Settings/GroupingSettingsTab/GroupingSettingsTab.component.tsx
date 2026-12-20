import * as stylex from '@stylexjs/stylex';

import {
  TABLE_GROUP_FOLDS,
  TABLE_GROUPING_MODES,
  TABLE_TOTALS_PLACEMENTS,
} from '#ui/components/Table/Table.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SettingsDraft } from '../Settings.types';

import { styles } from '../Settings.stylex';
import { useSetSettingsDraftField } from '../SettingsDraftContext/actions';
import { useGetSettingsDraft } from '../SettingsDraftContext/selectors';
import { SettingsOptionSection } from '../SettingsOptionSection';

export const GroupingSettingsTab = () => {
  const translations = useTranslations();
  const { settingsPage } = translations;
  const draft = useGetSettingsDraft();
  const setSettingsDraftField = useSetSettingsDraftField();

  const handleGroupingModeChange = (value: SettingsDraft['groupingMode']) => {
    setSettingsDraftField({ key: 'groupingMode', value });
  };

  const handleTotalsPlacementChange = (
    value: SettingsDraft['totalsPlacement'],
  ) => {
    setSettingsDraftField({ key: 'totalsPlacement', value });
  };

  const handleGroupFoldChange = (value: SettingsDraft['groupFold']) => {
    setSettingsDraftField({ key: 'groupFold', value });
  };

  return (
    <div {...stylex.props(styles.tabSections)}>
      <SettingsOptionSection
        description={settingsPage.groupingModeHint}
        name='settings-grouping-mode-preference'
        onChange={handleGroupingModeChange}
        options={TABLE_GROUPING_MODES.map((value) => ({
          description: translations.groupingModeDescriptions[value],
          label: translations.groupingModes[value],
          value,
        }))}
        title={settingsPage.groupingMode}
        value={draft.groupingMode}
      />

      <SettingsOptionSection
        description={settingsPage.totalsPlacementHint}
        name='settings-totals-placement-preference'
        onChange={handleTotalsPlacementChange}
        options={TABLE_TOTALS_PLACEMENTS.map((value) => ({
          description: translations.totalsPlacementDescriptions[value],
          label: translations.totalsPlacements[value],
          value,
        }))}
        title={settingsPage.totalsPlacement}
        value={draft.totalsPlacement}
      />

      <SettingsOptionSection
        description={settingsPage.groupFoldHint}
        name='settings-group-fold-preference'
        onChange={handleGroupFoldChange}
        options={TABLE_GROUP_FOLDS.map((value) => ({
          description: translations.groupFoldDescriptions[value],
          label: translations.groupFolds[value],
          value,
        }))}
        title={settingsPage.groupFold}
        value={draft.groupFold}
      />
    </div>
  );
};
