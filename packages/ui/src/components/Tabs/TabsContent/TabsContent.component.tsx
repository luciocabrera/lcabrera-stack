import * as stylex from '@stylexjs/stylex';

import type { TabsContentProps } from './TabsContent.types';

import { TabsPanelEdgesContext } from '../contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';
import { TabsSharedEdgesContext } from '../contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';
import { styles } from './TabsContent.stylex';
import { TabsPanelActivity } from './TabsPanelActivity/TabsPanelActivity.component';
import { useTabsScrollArea } from './useTabsScrollArea.hook';

export const TabsContent = ({
  activeTab,
  shouldFillHeight,
  tabs,
}: TabsContentProps) => {
  const isActiveFlush =
    tabs.find((tab) => tab.key === activeTab)?.hasPadding === false;
  const { areaStyles, hasPanelEdges, ref } = useTabsScrollArea({
    isActiveFlush,
    shouldFillHeight,
  });

  return (
    <div ref={ref} {...stylex.props(areaStyles)}>
      <TabsSharedEdgesContext value={false}>
        {tabs.map((tab) => (
          <TabsPanelActivity isActive={activeTab === tab.key} key={tab.key}>
            <div
              {...stylex.props(
                styles.tabPanel,
                hasPanelEdges && styles.tabPanelInPanel,
                tab.hasPadding === false && styles.tabPanelFlush,
                activeTab !== tab.key && styles.tabPanelClosed,
              )}
              aria-labelledby={`tab-${tab.key}`}
              hidden={activeTab !== tab.key}
              id={`tabpanel-${tab.key}`}
              role='tabpanel'
              tabIndex={0}
            >
              <TabsPanelEdgesContext
                value={hasPanelEdges && tab.hasPadding === false}
              >
                {tab.children}
              </TabsPanelEdgesContext>
            </div>
          </TabsPanelActivity>
        ))}
      </TabsSharedEdgesContext>
    </div>
  );
};
