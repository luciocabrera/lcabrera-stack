import * as stylex from '@stylexjs/stylex';

import { InfoBox } from '#ui/components/InfoBox';
import { useVirtualization } from '#ui/hooks';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { VirtualListBodyChildrenProps } from './VirtualListBodyChildren.types';

import {
  useGetContentMode,
  useGetTotalItems,
} from '../../contexts/data/selectors';
import { SkeletonOptions } from '../../SkeletonOptions';
import {
  DEFAULT_CONTAINER_HEIGHT,
  ITEM_HEIGHT,
} from '../../VirtualList.constants';
import { useScrollActiveIntoView } from '../hooks/useScrollActiveIntoView.hook';
import { VirtualListBodyOptions } from '../VirtualListBodyOptions';
import { styles } from './VirtualListBodyChildren.stylex';

export const VirtualListBodyChildren = ({
  scrollContainerRef,
}: VirtualListBodyChildrenProps) => {
  const translations = useTranslations();
  const contentMode = useGetContentMode();
  const totalItems = useGetTotalItems();

  const { containerHeight, endIndex, offsetY, startIndex, totalHeight } =
    useVirtualization({
      containerRef: scrollContainerRef,
      defaultContainerHeight: DEFAULT_CONTAINER_HEIGHT,
      itemHeight: ITEM_HEIGHT,
      overscan: 5,
      totalItems,
    });

  useScrollActiveIntoView({ containerHeight, scrollContainerRef });

  if (contentMode === 'loading') {
    return <SkeletonOptions containerHeight={containerHeight} />;
  }

  if (contentMode === 'empty') {
    return (
      <div {...stylex.props(styles.noResults)}>
        <InfoBox role='status'>{translations.select.empty}</InfoBox>
      </div>
    );
  }

  return (
    <VirtualListBodyOptions
      endIndex={endIndex}
      offsetY={offsetY}
      startIndex={startIndex}
      totalHeight={totalHeight}
    />
  );
};
