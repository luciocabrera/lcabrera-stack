import * as stylex from '@stylexjs/stylex';

import { SectionCard } from '#ui/components/SectionCard';
import { SAME_AS_ROWS_PREFERENCE } from '#ui/constants/tableDisplayPreferences.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { toDensityOptions } from '#ui/utils/toDensityOptions.util';

import type { SettingsDraft } from '../Settings.types';

import { styles } from '../Settings.stylex';
import { useSetSettingsDraftField } from '../SettingsDraftContext/actions';
import { useGetSettingsDraft } from '../SettingsDraftContext/selectors';
import { SettingsOptionGroup } from '../SettingsOptionGroup/SettingsOptionGroup.component';

export const TableDisplaySettingsTab = () => {
  const { densities, settingsPage, tableSettings } = useTranslations();
  const draft = useGetSettingsDraft();
  const setSettingsDraftField = useSetSettingsDraftField();

  const handleTableDensityChange = (value: SettingsDraft['tableDensity']) => {
    setSettingsDraftField({ key: 'tableDensity', value });
  };

  const handleTableHeaderDensityChange = (
    value: SettingsDraft['tableHeaderDensity'],
  ) => {
    setSettingsDraftField({ key: 'tableHeaderDensity', value });
  };

  const handleTableTitleDensityChange = (
    value: SettingsDraft['tableTitleDensity'],
  ) => {
    setSettingsDraftField({ key: 'tableTitleDensity', value });
  };

  return (
    <div {...stylex.props(styles.tabSections)}>
      <SectionCard
        description={settingsPage.densityHint}
        title={tableSettings.density}
      >
        <div {...stylex.props(styles.tabSections)}>
          <SettingsOptionGroup
            name='settings-table-density-preference'
            onChange={handleTableDensityChange}
            options={toDensityOptions({
              describeHeight: tableSettings.densityRowsHeight,
              translations: densities,
            })}
            title={tableSettings.densityRows}
            value={draft.tableDensity}
          />

          <SettingsOptionGroup
            name='settings-table-header-density-preference'
            onChange={handleTableHeaderDensityChange}
            options={[
              {
                description: settingsPage.headerSameAsRowsHint,
                label: tableSettings.densitySameAsRows,
                value: SAME_AS_ROWS_PREFERENCE,
              },
              ...toDensityOptions({
                describeHeight: tableSettings.densityHeadersHeight,
                translations: densities,
              }),
            ]}
            title={tableSettings.densityHeaders}
            value={draft.tableHeaderDensity}
          />

          <SettingsOptionGroup
            name='settings-table-title-density-preference'
            onChange={handleTableTitleDensityChange}
            options={[
              {
                description: settingsPage.titleSameAsRowsHint,
                label: tableSettings.densitySameAsRows,
                value: SAME_AS_ROWS_PREFERENCE,
              },
              ...toDensityOptions({ translations: densities }),
            ]}
            title={tableSettings.densityTitle}
            value={draft.tableTitleDensity}
          />
        </div>
      </SectionCard>
    </div>
  );
};
