import { Checkbox } from '#ui/components/Checkbox';
import { useAdoptEarlyInput } from '#ui/components/Form/fields/useAdoptEarlyInput.hook';
import { useFormField } from '#ui/components/Form/fields/useFormField.hook';
import { FormFieldChrome } from '#ui/components/Form/FormFieldChrome/FormFieldChrome.component';
import { ToggleSwitch } from '#ui/components/ToggleSwitch';

import type { BooleanFieldProps } from './BooleanField.types';

export const BooleanField = <TValues extends Record<string, unknown>>({
  field,
}: BooleanFieldProps<TValues>) => {
  const { ariaProps, error, fieldId, isDisabled, setValue, value } =
    useFormField<TValues>(field);

  const isChecked = Boolean(value);
  const variant = field.variant ?? 'checkbox';
  const isRequired =
    variant === 'checkbox' && field.clientValidation?.required === true;

  useAdoptEarlyInput({
    adopt: (control) => {
      if (
        control instanceof HTMLInputElement &&
        control.checked !== isChecked
      ) {
        setValue(control.checked);
      }
    },
    fieldId,
  });

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.checked);
  };

  return (
    <FormFieldChrome
      description={field.description}
      error={error}
      fieldId={fieldId}
      hideLabel={variant === 'toggle'}
      isRequired={isRequired}
      label={field.label}
    >
      {variant === 'toggle' ? (
        <ToggleSwitch
          {...ariaProps}
          id={fieldId}
          isChecked={isChecked}
          isDisabled={isDisabled}
          label={field.label}
          name={field.accessor}
          onChange={setValue}
        />
      ) : (
        <Checkbox
          {...ariaProps}
          id={fieldId}
          isChecked={isChecked}
          isDisabled={isDisabled}
          name={field.accessor}
          onChange={handleCheckboxChange}
          required={isRequired}
        />
      )}
    </FormFieldChrome>
  );
};
