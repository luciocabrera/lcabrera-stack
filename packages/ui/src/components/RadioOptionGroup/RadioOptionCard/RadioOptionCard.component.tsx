import * as stylex from '@stylexjs/stylex';

import { ColorSwatch } from '#ui/components/ColorSwatch';

import type { RadioOptionCardProps } from './RadioOptionCard.types';

import { styles } from '../RadioOptionGroup.stylex';

export const RadioOptionCard = <TValue extends string>({
  id,
  isChosen,
  isDisabled,
  layout,
  name,
  onChange,
  option,
}: RadioOptionCardProps<TValue>) => {
  const descriptionId = `${id}-description`;
  const labelId = `${id}-label`;

  return (
    <label
      {...stylex.props(
        styles.option,
        layout === 'grid' && styles.gridOption,
        isChosen && styles.optionSelected,
        isDisabled && styles.optionDisabled,
        layout === 'list' && styles.listOption,
      )}
    >
      <input
        {...stylex.props(
          styles.radio,
          layout === 'list' && styles.listRadio,
          isChosen && styles.radioChecked,
          isChosen && layout === 'list' && styles.listRadioChecked,
          isDisabled && styles.radioDisabled,
          isDisabled && isChosen && styles.radioCheckedDisabled,
        )}
        aria-describedby={option.description ? descriptionId : undefined}
        aria-labelledby={labelId}
        checked={isChosen}
        disabled={isDisabled}
        name={name}
        onChange={() => {
          onChange(option.value);
        }}
        type='radio'
        value={option.value}
      />
      {option.swatch !== undefined && <ColorSwatch color={option.swatch} />}
      <span {...stylex.props(styles.text)}>
        <span
          id={labelId}
          {...stylex.props(styles.label, isDisabled && styles.textDisabled)}
        >
          {option.label}
        </span>
        {Boolean(option.description) && (
          <>
            <br />
            <span
              id={descriptionId}
              {...stylex.props(
                styles.description,
                isDisabled && styles.textDisabled,
              )}
            >
              {option.description}
            </span>
          </>
        )}
      </span>
    </label>
  );
};
