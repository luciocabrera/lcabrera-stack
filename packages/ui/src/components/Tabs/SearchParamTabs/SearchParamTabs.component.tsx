import { use, useRef, useState } from 'react';
import {
  UNSAFE_DataRouterContext,
  useLocation,
  useNavigate,
} from 'react-router';

import { applySearchParamUpdates } from '#ui/routing/actions/applySearchParamUpdates.util';

import type { HoldTabArgs, SearchParamTabsProps } from '../Tabs.types';

import { TabsBase } from '../TabsBase/TabsBase.component';
import { getChoiceBase } from './utils/getChoiceBase.util';
import { isReloadPending } from './utils/isReloadPending.util';
import { reloadOnceSettled } from './utils/reloadOnceSettled.util';
import { waitForAction } from './utils/waitForAction.util';

export const SearchParamTabs = ({
  defaultSelectedTab,
  onSelectTab,
  searchParam,
  tabs,
  ...props
}: SearchParamTabsProps) => {
  const router = use(UNSAFE_DataRouterContext)?.router;
  const location = useLocation();
  const navigate = useNavigate();
  const [heldKey, setHeldKey] = useState<string>();
  const lastHeldKeyRef = useRef<string>(undefined);
  const openKey =
    heldKey ?? new URLSearchParams(location.search).get(searchParam);
  const defaultTab =
    tabs.find((tab) => tab.key === defaultSelectedTab) ?? tabs[0];
  const openTab = tabs.find((tab) => tab.key === openKey) ?? defaultTab;

  const writeTab = async (tabKey: string) => {
    const base = getChoiceBase({ location, routerState: router?.state });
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

    if (!base.isLeavingPage && nextSearch === searchParams.toString()) {
      return;
    }

    if (router && isReloadPending(router.state)) {
      void reloadOnceSettled(router);
    }

    await navigate(
      { search: nextSearch },
      {
        preventScrollReset: true,
        replace: base.shouldReplace,
        state: base.state,
      },
    );
  };

  const holdTab = async ({ dataRouter, tabKey }: HoldTabArgs) => {
    lastHeldKeyRef.current = tabKey;
    setHeldKey(tabKey);

    const { isStillOnPage } = await waitForAction(dataRouter);

    if (lastHeldKeyRef.current !== tabKey) {
      return;
    }

    lastHeldKeyRef.current = undefined;

    if (isStillOnPage) {
      await writeTab(tabKey);
    }

    setHeldKey(undefined);
  };

  const handleSelectTab = (tabKey: string) => {
    if (router?.state.navigation.state === 'submitting') {
      void holdTab({ dataRouter: router, tabKey });
    } else {
      void writeTab(tabKey);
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
