import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { CheckIcon } from '#ui/components/Icons';
import { Text } from '#ui/components/Text';
import { ICON_SIZE_XXS } from '#ui/design-system/constants';
import { isAriaInvalid } from '#ui/utils/isAriaInvalid.util';

import type { CheckboxProps } from './Checkbox.types';

import { styles } from './Checkbox.stylex';

export const Checkbox = ({
  customStylex,
  dataTestId,
  id,
  isChecked,
  isDisabled = false,
  isReadOnly = false,
  label,
  onChange,
  ...props
}: CheckboxProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const box = (
    <span {...stylex.props(styles.container)}>
      <input
        {...props}
        checked={isChecked}
        disabled={isDisabled}
        id={label === undefined ? id : inputId}
        onChange={onChange}
        readOnly={isReadOnly}
        type='checkbox'
        {...stylex.props(
          styles.input,
          isChecked && styles.inputChecked,
          isDisabled && styles.inputDisabled,
          isAriaInvalid(props['aria-invalid']) && styles.inputInvalid,
          customStylex,
        )}
      />
      {Boolean(isChecked) && (
        <span
          aria-hidden='true'
          data-testid={dataTestId}
          {...stylex.props(styles.iconContainer)}
        >
          <CheckIcon size={ICON_SIZE_XXS} />
        </span>
      )}
    </span>
  );

  if (label === undefined) return box;

  return (
    <span {...stylex.props(styles.field)}>
      {box}
      <Text
        as='label'
        customStylex={[styles.label, isDisabled && styles.labelDisabled]}
        htmlFor={inputId}
        size='sm'
      >
        {label}
      </Text>
    </span>
  );
};
