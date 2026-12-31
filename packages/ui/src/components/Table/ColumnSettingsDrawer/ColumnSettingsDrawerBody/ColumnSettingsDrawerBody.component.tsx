import type { TabItem } from '#ui/components/Tabs';

import { SidePanelBody } from '#ui/components/SidePanel';
import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useSetTableColumnSettingsSelectedTab } from '#ui/components/Table/contexts/TableConfig/meta/actions';
import {
  useGetTableColumnSelectedKey,
  useGetTableColumnSettingsSelectedTab,
  useGetTableSettingsTabOrder,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '#ui/components/Table/contexts/TableData/data/selectors';
import { orderSettingsTabs } from '#ui/components/Table/utils/orderSettingsTabs.util';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { resolveSettingsTabOrder } from '#ui/components/Table/utils/resolveSettingsTabOrder.util';
import { Tabs } from '#ui/components/Tabs';
import { TabsPanelEdgesContext } from '#ui/components/Tabs/contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { DetailsSection } from '../DetailsSection';
import { FilterSection } from '../FilterSection';
import { GeneralSection } from '../GeneralSection';
import { PinningSection } from '../PinningSection';
import { SortingSection } from '../SortingSection';

export const ColumnSettingsDrawerBody = <
  TData extends Record<string, unknown>,
>() => {
  const translations = useTranslations();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const columnKey = useGetTableColumnSelectedKey<TData>();
  const isBusy = isLoading || isLoadingMore;
  const column = useGetNormalizedColumn<TData>(columnKey);
  const selectedTab = useGetTableColumnSettingsSelectedTab();
  const setSelectedTab = useSetTableColumnSettingsSelectedTab();
  const tabOrder = useGetTableSettingsTabOrder();

  const { isFilterable, isSortable, isStatic } =
    resolveColumnCapabilities(column);

  const tabs: TabItem[] = orderSettingsTabs({
    order: resolveSettingsTabOrder(tabOrder),
    tabs: [
      {
        children: <GeneralSection columnKey={columnKey} isBusy={isBusy} />,
        header: translations.columnSettings.generalTab,
        key: 'general',
      },
      ...(isStatic
        ? []
        : [
            {
              children: <PinningSection isBusy={isBusy} />,
              header: translations.columnSettings.pinningTab,
              key: 'pinning',
            },
          ]),
      ...(isFilterable && column.dataType
        ? [
            {
              children: <FilterSection columnKey={columnKey} isBusy={isBusy} />,
              header: translations.columnSettings.filterTab,
              key: 'filter',
            },
          ]
        : []),
      ...(isSortable
        ? [
            {
              children: <SortingSection isBusy={isBusy} />,
              header: translations.columnSettings.sortingTab,
              key: 'sorting',
            },
          ]
        : []),
      {
        children: <DetailsSection columnKey={columnKey} />,
        header: translations.columnSettings.detailsTab,
        key: 'details',
      },
    ],
  });

  return (
    <SidePanelBody hasScrollRoom={false}>
      <TabsPanelEdgesContext value={true}>
        <Tabs
          isBusy={isBusy}
          label={translations.common.settingsTabs}
          onSelectTab={setSelectedTab}
          selectedTab={selectedTab}
          tabs={tabs}
        />
      </TabsPanelEdgesContext>
    </SidePanelBody>
  );
};
