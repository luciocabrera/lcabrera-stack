import type { TabItem } from '../Tabs.types';

export type TabsHeaderProps = {
  readonly activeTab: string | undefined;
  readonly isBusy: boolean;
  readonly label: string;
  readonly onSelectTab: (tabKey: string) => void;
  readonly tabs: readonly TabItem[];
};

export type TabsScrollDirection = 'end' | 'start';
