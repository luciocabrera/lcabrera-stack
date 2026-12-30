import type { ReactNode } from 'react';

import { use } from 'react';

import { TabsPanelEdgesContext } from '#ui/components/Tabs/contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';

type MockTabsProps = {
  readonly isBusy?: boolean;
  readonly onSelectTab?: (tabKey: string) => void;
  readonly selectedTab?: string;
  readonly tabs: readonly {
    readonly children: ReactNode;
    readonly hasPadding?: boolean;
    readonly header: string;
    readonly key: string;
  }[];
};

export const MockTabs = ({
  isBusy,
  onSelectTab,
  selectedTab,
  tabs,
}: MockTabsProps) => (
  <div
    data-busy={String(isBusy)}
    data-has-panel-edges={String(use(TabsPanelEdgesContext))}
    data-selected-tab={selectedTab}
    data-testid='tabs'
  >
    <button
      onClick={() => {
        onSelectTab?.('sorting');
      }}
      type='button'
    >
      Select sorting tab
    </button>
    {tabs.map((tab) => (
      <section
        data-has-padding={String(tab.hasPadding !== false)}
        key={tab.key}
      >
        <h2>{tab.header}</h2>
        {tab.children}
      </section>
    ))}
  </div>
);
