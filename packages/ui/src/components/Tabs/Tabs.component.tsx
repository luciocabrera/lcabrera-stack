import { FormLeaveHost } from '#ui/components/Form/FormLeaveGuard/FormLeaveHost/FormLeaveHost.component';

import type { TabsProps } from './Tabs.types';

import { SearchParamTabs } from './SearchParamTabs/SearchParamTabs.component';
import { TabsBase } from './TabsBase/TabsBase.component';

export const Tabs = ({ searchParam, ...props }: TabsProps) => (
  <FormLeaveHost>
    {searchParam === undefined ? (
      <TabsBase {...props} />
    ) : (
      <SearchParamTabs {...props} searchParam={searchParam} />
    )}
  </FormLeaveHost>
);
