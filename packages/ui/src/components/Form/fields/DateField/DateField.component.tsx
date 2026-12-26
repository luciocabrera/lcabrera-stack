import * as stylex from '@stylexjs/stylex';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { useAdoptEarlyText } from '#ui/components/Form/fields/useAdoptEarlyText.hook';
import { useFormField } from '#ui/components/Form/fields/useFormField.hook';
import { FormFieldChrome } from '#ui/components/Form/FormFieldChrome/FormFieldChrome.component';
import { isAriaInvalid } from '#ui/utils/isAriaInvalid.util';

import type { DateFieldProps } from './DateField.types';

export const DateField = <TValues extends Record<string, unknown>>({
  field,
}: DateFieldProps<TValues>) => {
  const { ariaProps, error, fieldId, isDisabled, setValue, value } =
    useFormField<TValues>(field);

  const stringValue = (value as string | undefined) ?? '';

  useAdoptEarlyText({ fieldId, onText: setValue, servedText: stringValue });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  return (
    <FormFieldChrome
      description={field.description}
      error={error}
      fieldId={fieldId}
      isRequired={field.clientValidation?.required}
      label={field.label}
    >
      <div {...stylex.props(formInputStyles.inputWrapper)}>
        <input
          {...ariaProps}
          disabled={isDisabled}
          id={fieldId}
          name={field.accessor}
          onChange={handleChange}
          required={field.clientValidation?.required}
          type={field.type === 'datetime' ? 'datetime-local' : 'date'}
          value={stringValue}
          {...stylex.props(
            formInputStyles.input,
            isAriaInvalid(ariaProps['aria-invalid']) && formInputStyles.invalid,
          )}
        />
      </div>
    </FormFieldChrome>
  );
};
