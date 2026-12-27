import type { TabsProps } from './Tabs.types';

import { SearchParamTabs } from './SearchParamTabs/SearchParamTabs.component';
import { TabsBase } from './TabsBase/TabsBase.component';

export const Tabs = ({ searchParam, ...props }: TabsProps) =>
  searchParam === undefined ? (
    <TabsBase {...props} />
  ) : (
    <SearchParamTabs {...props} searchParam={searchParam} />
  );
