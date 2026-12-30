import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import type { RadioOptionGroupProps } from './RadioOptionGroup.types';

import { RadioOptionCard } from './RadioOptionCard/RadioOptionCard.component';
import { styles } from './RadioOptionGroup.stylex';

export const RadioOptionGroup = <TValue extends string>({
  isDisabled = false,
  layout = 'column',
  name,
  onChange,
  options,
  value,
  ...ariaProps
}: RadioOptionGroupProps<TValue>) => {
  const groupId = useId();

  return (
    <div
      {...ariaProps}
      role='radiogroup'
      {...stylex.props(
        styles.container,
        layout === 'grid' && styles.grid,
        layout === 'list' && styles.list,
      )}
    >
      {options.map((option, index) => (
        <RadioOptionCard
          id={`${groupId}-option-${index}`}
          isChosen={value === option.value}
          isDisabled={isDisabled}
          key={option.value}
          layout={layout}
          name={name}
          onChange={onChange}
          option={option}
        />
      ))}
    </div>
  );
};
