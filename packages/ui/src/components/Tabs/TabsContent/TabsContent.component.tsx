import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { useHasOverflowed } from '#ui/hooks/useHasOverflowed.hook';

import type { TabsContentProps } from './TabsContent.types';

import { TabsPanelEdgesContext } from '../contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';
import { TabsSharedEdgesContext } from '../contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';
import { styles } from './TabsContent.stylex';
import { TabsPanelActivity } from './TabsPanelActivity/TabsPanelActivity.component';

export const TabsContent = ({
  activeTab,
  shouldFillHeight,
  tabs,
}: TabsContentProps) => {
  const hasSharedEdges = use(TabsSharedEdgesContext) && shouldFillHeight;
  const hasPanelEdges = use(TabsPanelEdgesContext) && shouldFillHeight;
  const isActiveFlush =
    tabs.find((tab) => tab.key === activeTab)?.hasPadding === false;
  const ref = useRef<HTMLDivElement>(null);
  const hasOverflowed = useHasOverflowed({ ref });
  const hasGutter =
    shouldFillHeight && !hasPanelEdges && (!hasSharedEdges || hasOverflowed);

  return (
    <div
      ref={hasSharedEdges ? ref : undefined}
      {...stylex.props(
        shouldFillHeight && styles.tabContent,
        hasSharedEdges && styles.sharedEdges,
        hasPanelEdges && !isActiveFlush && styles.panelEdges,
        hasGutter && styles.gutter,
      )}
    >
      <TabsSharedEdgesContext value={false}>
        {tabs.map((tab) => (
          <TabsPanelActivity isActive={activeTab === tab.key} key={tab.key}>
            <div
              {...stylex.props(
                styles.tabPanel,
                hasPanelEdges &&
                  tab.hasPadding !== false &&
                  styles.tabPanelInPanel,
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
