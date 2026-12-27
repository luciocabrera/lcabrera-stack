import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TabsBaseProps } from '../Tabs.types';

import { styles } from '../Tabs.stylex';
import { TabsContent } from '../TabsContent/TabsContent.component';
import { TabsHeader } from '../TabsHeader/TabsHeader.component';

export const TabsBase = ({
  defaultSelectedTab,
  isBusy = false,
  label,
  onSelectTab,
  selectedTab,
  shouldFillHeight = true,
  tabs,
  ...props
}: TabsBaseProps) => {
  const translations = useTranslations();
  const [uncontrolledActiveTab, setUncontrolledActiveTab] = useState(
    defaultSelectedTab ?? tabs[0]?.key ?? '',
  );
  const isControlled = selectedTab !== undefined;
  const requestedActiveTab = isControlled ? selectedTab : uncontrolledActiveTab;
  const hasRequestedTab = tabs.some((tab) => tab.key === requestedActiveTab);
  const activeTab = hasRequestedTab ? requestedActiveTab : (tabs[0]?.key ?? '');

  const handleSelectTab = (nextActiveTab: string) => {
    if (isBusy) {
      return;
    }

    if (!isControlled) {
      setUncontrolledActiveTab(nextActiveTab);
    }
    onSelectTab?.(nextActiveTab);
  };

  return (
    <div
      {...stylex.props(styles.container, shouldFillHeight && styles.fillHeight)}
      {...props}
    >
      <TabsHeader
        activeTab={activeTab}
        isBusy={isBusy}
        label={label ?? translations.common.sections}
        onSelectTab={handleSelectTab}
        tabs={tabs}
      />
      <TabsContent
        activeTab={activeTab}
        shouldFillHeight={shouldFillHeight}
        tabs={tabs}
      />
    </div>
  );
};
