import type { KeyboardEvent, MouseEvent } from 'react';

import * as stylex from '@stylexjs/stylex';

import { Avatar } from '#ui/components/Avatar';
import { Checkbox } from '#ui/components/Checkbox';

import type { SelectOptionProps } from './SelectOption.types';

import { skeletonStyles, styles } from '../VirtualList.stylex';

const keepFocusInSearch = (event: MouseEvent<HTMLDivElement>) => {
  event.preventDefault();
};

export const SelectOption = ({
  avatar,
  hasCheckbox = true,
  id,
  index,
  isActive,
  isLoading,
  isSelected,
  onToggle,
  option,
  setSize,
}: SelectOptionProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    onToggle();
  };

  return (
    <div
      aria-disabled={isLoading}
      aria-posinset={index + 1}
      aria-selected={isSelected}
      aria-setsize={setSize}
      id={id}
      onClick={isLoading ? undefined : onToggle}
      onKeyDown={isLoading ? undefined : handleKeyDown}
      onMouseDown={keepFocusInSearch}
      role='option'
      tabIndex={-1}
      {...stylex.props(
        styles.option,
        isActive && styles.optionActive,
        isLoading && styles.optionDisabled,
      )}
    >
      {Boolean(hasCheckbox) && (
        <span aria-hidden='true' inert {...stylex.props(styles.optionCheckbox)}>
          <Checkbox isChecked={isSelected} isDisabled={isLoading} isReadOnly />
        </span>
      )}
      {avatar !== undefined && (
        <Avatar {...avatar} isDecorative name={option} size='sm' />
      )}
      <span {...stylex.props(styles.label)}>{option}</span>
      {Boolean(isLoading) && (
        <div {...stylex.props(skeletonStyles.loadingOverlay)}>
          <div {...stylex.props(skeletonStyles.shimmerWave)} />
        </div>
      )}
    </div>
  );
};
