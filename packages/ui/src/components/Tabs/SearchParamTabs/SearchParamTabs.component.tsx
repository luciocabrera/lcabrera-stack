import { useLocation, useNavigate } from 'react-router';

import { applySearchParamUpdates } from '#ui/routing/actions/applySearchParamUpdates.util';

import type { SearchParamTabsProps } from '../Tabs.types';

import { TabsBase } from '../TabsBase/TabsBase.component';

export const SearchParamTabs = ({
  defaultSelectedTab,
  onSelectTab,
  searchParam,
  tabs,
  ...props
}: SearchParamTabsProps) => {
  const { hash, search, state } = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(search);
  const defaultTab =
    tabs.find((tab) => tab.key === defaultSelectedTab) ?? tabs[0];
  const openTab =
    tabs.find((tab) => tab.key === searchParams.get(searchParam)) ?? defaultTab;

  const handleSelectTab = (tabKey: string) => {
    const { searchParams: nextSearchParams } = applySearchParamUpdates({
      searchParams,
      updates: [
        { key: searchParam, value: tabKey === defaultTab?.key ? '' : tabKey },
      ],
    });
    const nextSearch = nextSearchParams.toString();

    if (nextSearch !== searchParams.toString()) {
      void navigate(
        { hash, search: nextSearch },
        { preventScrollReset: true, replace: true, state },
      );
    }

    onSelectTab?.(tabKey);
  };

  return (
    <TabsBase
      {...props}
      onSelectTab={handleSelectTab}
      selectedTab={openTab?.key ?? ''}
      tabs={tabs}
    />
  );
};
