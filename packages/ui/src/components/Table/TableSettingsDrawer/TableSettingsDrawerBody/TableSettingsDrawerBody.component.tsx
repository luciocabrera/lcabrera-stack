import { use } from 'react';

import type { TabItem } from '#ui/components/Tabs';

import { SidePanelBody } from '#ui/components/SidePanel';
import { useSetTableSettingsSelectedTab } from '#ui/components/Table/contexts/TableConfig/meta/actions';
import {
  useGetTableIsGroupingEnabled,
  useGetTableSettingsSelectedTab,
  useGetTableSettingsTabOrder,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { orderSettingsTabs } from '#ui/components/Table/utils/orderSettingsTabs.util';
import { resolveSettingsTabOrder } from '#ui/components/Table/utils/resolveSettingsTabOrder.util';
import { Tabs } from '#ui/components/Tabs';
import { TabsPanelEdgesContext } from '#ui/components/Tabs/contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableSettingsDrawerBodyProps } from './TableSettingsDrawerBody.types';

import { ColumnOrderSection } from '../ColumnOrderSection';
import { ColumnOrderSectionProvider } from '../ColumnOrderSection/ColumnOrderSectionContext/ColumnOrderSectionContext.provider';
import { DetailsSection } from '../DetailsSection';
import { DisplaySettingsSection } from '../DisplaySettingsSection';
import { FiltersSection } from '../FiltersSection';
import { GeneralSettingsSection } from '../GeneralSettingsSection';
import { GroupingSection } from '../GroupingSection';
import { SortingSection } from '../SortingSection';

export const TableSettingsDrawerBody = ({
  isBusy = false,
}: TableSettingsDrawerBodyProps) => {
  const translations = useTranslations();
  const { features } = use(TablePresentationContext);
  const selectedTab = useGetTableSettingsSelectedTab();
  const setSelectedTab = useSetTableSettingsSelectedTab();
  const isGroupingEnabled = useGetTableIsGroupingEnabled();
  const tabOrder = useGetTableSettingsTabOrder();

  const groupingTabs: TabItem[] = isGroupingEnabled
    ? [
        {
          children: <GroupingSection isBusy={isBusy} />,
          hasPadding: false,
          header: translations.tableSettings.groupingTab,
          key: 'grouping',
        },
      ]
    : [];

  const detailsTabs: TabItem[] = features.details
    ? [
        {
          children: <DetailsSection isBusy={isBusy} />,
          header: translations.tableSettings.detailsTab,
          key: 'details',
        },
      ]
    : [];

  const displayTab: TabItem = {
    children: <DisplaySettingsSection isBusy={isBusy} />,
    header: translations.tableSettings.displayTab,
    key: 'display',
  };

  const allTabs: TabItem[] = orderSettingsTabs({
    order: resolveSettingsTabOrder(tabOrder),
    tabs: [
      {
        children: <GeneralSettingsSection isBusy={isBusy} />,
        header: translations.tableSettings.generalTab,
        key: 'general',
      },
      {
        children: <ColumnOrderSection isBusy={isBusy} />,
        header: translations.tableSettings.columnsTab,
        key: 'columns',
      },
      {
        children: <FiltersSection isBusy={isBusy} />,
        header: translations.tableSettings.filtersTab,
        key: 'filters',
      },
      {
        children: <SortingSection isBusy={isBusy} />,
        header: translations.tableSettings.sortingTab,
        key: 'sorting',
      },
      ...groupingTabs,
      ...detailsTabs,
      displayTab,
    ],
  });
  const tabs = features.settings ? allTabs : [displayTab];

  return (
    <SidePanelBody hasScrollRoom={false}>
      <ColumnOrderSectionProvider>
        <TabsPanelEdgesContext value={true}>
          <Tabs
            isBusy={isBusy}
            label={translations.common.settingsTabs}
            onSelectTab={setSelectedTab}
            selectedTab={selectedTab}
            tabs={tabs}
          />
        </TabsPanelEdgesContext>
      </ColumnOrderSectionProvider>
    </SidePanelBody>
  );
};
