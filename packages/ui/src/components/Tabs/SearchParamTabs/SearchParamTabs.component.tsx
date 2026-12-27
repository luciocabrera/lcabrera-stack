import { use } from 'react';
import {
  UNSAFE_DataRouterContext,
  useLocation,
  useNavigate,
} from 'react-router';

import { applySearchParamUpdates } from '#ui/routing/actions/applySearchParamUpdates.util';

import type { SearchParamTabsProps } from '../Tabs.types';

import { TabsBase } from '../TabsBase/TabsBase.component';
import { getChoiceBase } from './utils/getChoiceBase.util';

export const SearchParamTabs = ({
  defaultSelectedTab,
  onSelectTab,
  searchParam,
  tabs,
  ...props
}: SearchParamTabsProps) => {
  const dataRouter = use(UNSAFE_DataRouterContext);
  const location = useLocation();
  const navigate = useNavigate();
  const openKey = new URLSearchParams(location.search).get(searchParam);
  const defaultTab =
    tabs.find((tab) => tab.key === defaultSelectedTab) ?? tabs[0];
  const openTab = tabs.find((tab) => tab.key === openKey) ?? defaultTab;

  const handleSelectTab = (tabKey: string) => {
    const base = getChoiceBase({
      location,
      routerState: dataRouter?.router.state,
    });
    const searchParams = new URLSearchParams(base.search);
    const { searchParams: nextSearchParams } = applySearchParamUpdates({
      searchParams,
      updates: [
        {
          key: searchParam,
          value: tabKey === defaultTab?.key ? '' : tabKey,
        },
      ],
    });
    const nextSearch = nextSearchParams.toString();

    if (base.isLeavingPage || nextSearch !== searchParams.toString()) {
      void navigate(
        { search: nextSearch },
        {
          preventScrollReset: true,
          replace: base.shouldReplace,
          state: base.state,
        },
      );
    }

    onSelectTab?.(tabKey);
  };

  return (
    <TabsBase
      {...props}
      onSelectTab={handleSelectTab}
      selectedTab={openTab?.key}
      tabs={tabs}
    />
  );
};
