import * as stylex from '@stylexjs/stylex';

import { Checkbox } from '#ui/components/Checkbox';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { SelectAllOptionProps } from './SelectAllOption.types';

import { skeletonStyles, styles } from '../VirtualList.stylex';

export const SelectAllOption = ({
  isAllSelected,
  isLoading,
  onSelectAll,
}: SelectAllOptionProps) => {
  const labels = useLabels();

  return (
    <label {...stylex.props(styles.option, isLoading && styles.optionDisabled)}>
      <Checkbox
        isChecked={isAllSelected}
        isDisabled={isLoading}
        onChange={onSelectAll}
      />
      <span {...stylex.props(styles.label)}>
        {isAllSelected ? labels.select.deselectAll : labels.select.selectAll}
      </span>
      {Boolean(isLoading) && (
        <div {...stylex.props(skeletonStyles.loadingOverlay)}>
          <div {...stylex.props(skeletonStyles.shimmerWave)} />
        </div>
      )}
    </label>
  );
};
