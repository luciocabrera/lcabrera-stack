import * as stylex from '@stylexjs/stylex';

import { ColorSwatch } from '#ui/components/ColorSwatch';

import type { RadioOptionCardProps } from './RadioOptionCard.types';

import { styles } from '../RadioOptionGroup.stylex';
import { RadioOptionText } from './RadioOptionText/RadioOptionText.component';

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
      <RadioOptionText
        descriptionId={descriptionId}
        isDisabled={isDisabled}
        labelId={labelId}
        option={option}
      />
    </label>
  );
};
