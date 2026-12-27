import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { useHasOverflowed } from '#ui/hooks/useHasOverflowed.hook';

import type { TabsContentProps } from './TabsContent.types';

import { TabsSharedEdgesContext } from '../contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';
import { styles } from './TabsContent.stylex';
import { TabsPanelActivity } from './TabsPanelActivity/TabsPanelActivity.component';

export const TabsContent = ({
  activeTab,
  shouldFillHeight,
  tabs,
}: TabsContentProps) => {
  const hasSharedEdges = use(TabsSharedEdgesContext) && shouldFillHeight;
  const ref = useRef<HTMLDivElement>(null);
  const hasOverflowed = useHasOverflowed({ ref });
  const hasGutter = shouldFillHeight && (!hasSharedEdges || hasOverflowed);

  return (
    <div
      ref={hasSharedEdges ? ref : undefined}
      {...stylex.props(
        shouldFillHeight && styles.tabContent,
        hasSharedEdges && styles.sharedEdges,
        hasGutter && styles.gutter,
      )}
    >
      <TabsSharedEdgesContext value={false}>
        {tabs.map((tab) => (
          <TabsPanelActivity isActive={activeTab === tab.key} key={tab.key}>
            <div
              {...stylex.props(
                styles.tabPanel,
                tab.hasPadding === false && styles.tabPanelFlush,
                activeTab !== tab.key && styles.tabPanelClosed,
              )}
              aria-labelledby={`tab-${tab.key}`}
              hidden={activeTab !== tab.key}
              id={`tabpanel-${tab.key}`}
              role='tabpanel'
              tabIndex={0}
            >
              {tab.children}
            </div>
          </TabsPanelActivity>
        ))}
      </TabsSharedEdgesContext>
    </div>
  );
};
