import { startTransition, use, useState } from 'react';
import {
  UNSAFE_DataRouterContext,
  useLocation,
  useNavigate,
} from 'react-router';

import type { SearchParamUpdate } from '#ui/routing/actions/applySearchParamUpdates.util';

import { applySearchParamUpdates } from '#ui/routing/actions/applySearchParamUpdates.util';

import type { SearchParamTabsProps } from '../Tabs.types';

import { TabsBase } from '../TabsBase/TabsBase.component';
import { getChoiceBase } from './utils/getChoiceBase.util';
import { getHeldChoices } from './utils/getHeldChoices.service';
import { isReloadPending } from './utils/isReloadPending.util';
import { reloadOnceSettled } from './utils/reloadOnceSettled.service';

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
  const openKey =
    heldKey ?? new URLSearchParams(location.search).get(searchParam);
  const defaultTab =
    tabs.find((tab) => tab.key === defaultSelectedTab) ?? tabs[0];
  const openTab = tabs.find((tab) => tab.key === openKey) ?? defaultTab;

  const writeChoices = async (updates: readonly SearchParamUpdate[]) => {
    const base = getChoiceBase({ location, routerState: router?.state });
    const searchParams = new URLSearchParams(base.search);
    const { searchParams: nextSearchParams } = applySearchParamUpdates({
      searchParams,
      updates,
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

  const releaseHeldKey = () => {
    startTransition(() => {
      setHeldKey(undefined);
    });
  };

  const handleSelectTab = (tabKey: string) => {
    const update = {
      key: searchParam,
      value: tabKey === defaultTab?.key ? '' : tabKey,
    };

    if (router?.state.navigation.state === 'submitting') {
      setHeldKey(tabKey);
      void getHeldChoices(router)
        .hold({ update, write: writeChoices })
        .finally(releaseHeldKey);
    } else if (router) {
      setHeldKey((current) => (current === undefined ? undefined : tabKey));
      getHeldChoices(router).write({ update, write: writeChoices });
    } else {
      void writeChoices([update]);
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
