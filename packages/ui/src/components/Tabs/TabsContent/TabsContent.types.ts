import type { TabItem } from '../Tabs.types';

export type TabsContentProps = {
  readonly activeTab: string;
  readonly shouldFillHeight: boolean;
  readonly tabs: readonly TabItem[];
};
