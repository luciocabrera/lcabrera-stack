import * as stylex from '@stylexjs/stylex';
import { Activity, use, useRef } from 'react';

import { useHasOverflowed } from '#ui/hooks/useHasOverflowed.hook';

import type { TabsContentProps } from './TabsContent.types';

import { TabsSharedEdgesContext } from '../contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';
import { styles } from './TabsContent.stylex';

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
          <Activity
            key={tab.key}
            mode={activeTab === tab.key ? 'visible' : 'hidden'}
          >
            <div
              {...stylex.props(
                styles.tabPanel,
                tab.hasPadding === false && styles.tabPanelFlush,
              )}
              aria-labelledby={`tab-${tab.key}`}
              id={`tabpanel-${tab.key}`}
              role='tabpanel'
              tabIndex={0}
            >
              {tab.children}
            </div>
          </Activity>
        ))}
      </TabsSharedEdgesContext>
    </div>
  );
};
