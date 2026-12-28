import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { ColorSwatch } from '#ui/components/ColorSwatch';

import type { RadioOptionGroupProps } from './RadioOptionGroup.types';

import { styles } from './RadioOptionGroup.stylex';

export const RadioOptionGroup = <TValue extends string>({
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
      {...stylex.props(styles.container, layout === 'grid' && styles.grid)}
    >
      {options.map((option, index) => {
        const optionId = `${groupId}-option-${index}`;
        const descriptionId = `${optionId}-description`;
        const labelId = `${optionId}-label`;

        return (
          <label
            key={option.value}
            {...stylex.props(
              styles.option,
              layout === 'grid' && styles.gridOption,
              value === option.value && styles.optionSelected,
            )}
          >
            <input
              {...stylex.props(
                styles.radio,
                value === option.value && styles.radioChecked,
              )}
              aria-describedby={option.description ? descriptionId : undefined}
              aria-labelledby={labelId}
              checked={value === option.value}
              name={name}
              onChange={() => {
                onChange(option.value);
              }}
              type='radio'
              value={option.value}
            />
            {option.swatch !== undefined && (
              <ColorSwatch color={option.swatch} />
            )}
            <span {...stylex.props(styles.text)}>
              <span id={labelId} {...stylex.props(styles.label)}>
                {option.label}
              </span>
              {Boolean(option.description) && (
                <>
                  <br />
                  <span
                    id={descriptionId}
                    {...stylex.props(styles.description)}
                  >
                    {option.description}
                  </span>
                </>
              )}
            </span>
          </label>
        );
      })}
    </div>
  );
};
