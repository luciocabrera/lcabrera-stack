import * as stylex from '@stylexjs/stylex';

import { Checkbox } from '#ui/components/Checkbox';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SelectAllOptionProps } from './SelectAllOption.types';

import { skeletonStyles, styles } from '../VirtualList.stylex';

export const SelectAllOption = ({
  isAllSelected,
  isLoading,
  onSelectAll,
}: SelectAllOptionProps) => {
  const translations = useTranslations();

  return (
    <label {...stylex.props(styles.option, isLoading && styles.optionDisabled)}>
      <Checkbox
        isChecked={isAllSelected}
        isDisabled={isLoading}
        onChange={onSelectAll}
      />
      <span {...stylex.props(styles.label)}>
        {isAllSelected
          ? translations.select.deselectAll
          : translations.select.selectAll}
      </span>
      {Boolean(isLoading) && (
        <div {...stylex.props(skeletonStyles.loadingOverlay)}>
          <div {...stylex.props(skeletonStyles.shimmerWave)} />
        </div>
      )}
    </label>
  );
};
