import * as stylex from '@stylexjs/stylex';

import { useAdoptEarlyChoice } from '#ui/components/Form/fields/useAdoptEarlyChoice.hook';
import { useFormField } from '#ui/components/Form/fields/useFormField.hook';
import { FormFieldChrome } from '#ui/components/Form/FormFieldChrome/FormFieldChrome.component';
import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';

import type { RadioFieldProps } from './RadioField.types';

import { styles } from './RadioField.stylex';

export const RadioField = <TValues extends Record<string, unknown>>({
  field,
}: RadioFieldProps<TValues>) => {
  const { ariaProps, error, fieldId, isDisabled, labelId, setValue, value } =
    useFormField<TValues>(field);

  useAdoptEarlyChoice({ fieldId, setValue, value });

  const handleChange = (next: string) => {
    setValue(next);
  };

  return (
    <FormFieldChrome
      description={field.description}
      error={error}
      fieldId={fieldId}
      isRequired={field.clientValidation?.required}
      label={field.label}
    >
      <fieldset disabled={isDisabled} {...stylex.props(styles.fieldset)}>
        <RadioOptionGroup
          {...ariaProps}
          aria-labelledby={labelId}
          aria-required={field.clientValidation?.required}
          isDisabled={isDisabled}
          name={field.accessor}
          onChange={handleChange}
          options={field.options}
          value={(value as string | undefined) ?? ''}
        />
      </fieldset>
    </FormFieldChrome>
  );
};
