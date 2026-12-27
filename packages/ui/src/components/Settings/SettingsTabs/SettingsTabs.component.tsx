import type { TabItem } from '#ui/components/Tabs';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { Tabs } from '#ui/components/Tabs';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { GroupingSettingsTab } from '../GroupingSettingsTab';
import { NavigationSettingsTab } from '../NavigationSettingsTab';
import { PinningSettingsTab } from '../PinningSettingsTab';
import { TableDisplaySettingsTab } from '../TableDisplaySettingsTab';
import { TablePanelSettingsTab } from '../TablePanelSettingsTab';

const toTabs = (
  settingsPage: Translations['settingsPage'],
): readonly TabItem[] => [
  {
    children: <NavigationSettingsTab />,
    header: settingsPage.navigationTab,
    key: 'navigation',
  },
  {
    children: <PinningSettingsTab />,
    header: settingsPage.pinningTab,
    key: 'pinning',
  },
  {
    children: <GroupingSettingsTab />,
    header: settingsPage.groupingTab,
    key: 'grouping',
  },
  {
    children: <TableDisplaySettingsTab />,
    header: settingsPage.tableDisplayTab,
    key: 'table-display',
  },
  {
    children: <TablePanelSettingsTab />,
    header: settingsPage.tablePanelTab,
    key: 'table-panel',
  },
];

export const SettingsTabs = () => {
  const { common, settingsPage } = useTranslations();

  return (
    <Tabs
      defaultSelectedTab='pinning'
      label={common.settingsTabs}
      tabs={toTabs(settingsPage)}
    />
  );
};
