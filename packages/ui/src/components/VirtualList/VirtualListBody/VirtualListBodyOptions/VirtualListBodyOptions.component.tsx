import * as stylex from '@stylexjs/stylex';

import type { VirtualListBodyOptionsProps } from './VirtualListBodyOptions.types';

import {
  useGetFilteredOptions,
  useGetShouldShowSelectAll,
} from '../../contexts/data/selectors';
import { useGetActiveIndex } from '../../contexts/list/selectors';
import { VirtualizedOption } from '../../VirtualizedOption';
import { ITEM_HEIGHT } from '../../VirtualList.constants';
import { styles } from './VirtualListBodyOptions.stylex';

export const VirtualListBodyOptions = ({
  endIndex,
  offsetY,
  startIndex,
  totalHeight,
}: VirtualListBodyOptionsProps) => {
  const activeIndex = useGetActiveIndex();
  const filteredOptions = useGetFilteredOptions();
  const shouldShowSelectAll = useGetShouldShowSelectAll();

  const isActiveOutsideWindow =
    activeIndex >= 0 && (activeIndex < startIndex || activeIndex >= endIndex);

  return (
    <div {...stylex.props(styles.virtualScrollArea(totalHeight))}>
      <div {...stylex.props(styles.virtualOffset(offsetY))}>
        {Array.from({ length: endIndex - startIndex }, (_, i) => {
          const index = startIndex + i;
          let key = `option-${index}`;
          if (index === 0 && shouldShowSelectAll) {
            key = 'select-all';
          } else {
            const optionIndex = shouldShowSelectAll ? index - 1 : index;
            key = filteredOptions[optionIndex] ?? key;
          }

          return <VirtualizedOption index={index} key={key} />;
        })}
      </div>
      {Boolean(isActiveOutsideWindow) && (
        <div
          {...stylex.props(
            styles.activeOutsideWindow(activeIndex * ITEM_HEIGHT),
          )}
        >
          <VirtualizedOption index={activeIndex} />
        </div>
      )}
    </div>
  );
};
