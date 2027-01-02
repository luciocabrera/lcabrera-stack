import { use, useRef } from 'react';

import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { useScrollBarWidth } from '#ui/hooks/useScrollBarWidth.hook';

import { TabsPanelEdgesContext } from '../contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';
import { TabsSharedEdgesContext } from '../contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';
import { styles } from './TabsContent.stylex';

type UseTabsScrollAreaArgs = {
  readonly isActiveFlush: boolean;
  readonly shouldFillHeight: boolean;
};

/** The area the tab panels scroll in: whether it sits at the edges of a side panel, its ref, and its styles, which keep the scroll bar's room. */
export const useTabsScrollArea = ({
  isActiveFlush,
  shouldFillHeight,
}: UseTabsScrollAreaArgs) => {
  const hasSharedEdges = use(TabsSharedEdgesContext) && shouldFillHeight;
  const hasPanelEdges = use(TabsPanelEdgesContext) && shouldFillHeight;
  const ref = useRef<HTMLDivElement>(null);
  const barWidth = useScrollBarWidth({ isEnabled: hasSharedEdges, ref });

  if (!shouldFillHeight) return { areaStyles: [], hasPanelEdges, ref };

  const roomStyles = hasSharedEdges
    ? [
        styles.sharedEdges,
        barWidth !== undefined && [scrollRoom.bothEdges, styles.room(barWidth)],
      ]
    : [
        !(hasPanelEdges && isActiveFlush) && [
          styles.ownEdges,
          scrollRoom.bothEdges,
        ],
      ];

  return {
    areaStyles: [
      styles.tabContent,
      hasPanelEdges && !isActiveFlush && styles.panelEdges,
      ...roomStyles,
    ],
    hasPanelEdges,
    ref,
  };
};
