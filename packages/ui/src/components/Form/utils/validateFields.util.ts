import type { FieldErrors, LeafFieldDef } from '#ui/components/Form/Form.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { validateField } from './validateField.util';

type ValidateFieldsArgs<TValues extends Record<string, unknown>> = {
  readonly leafFields: readonly LeafFieldDef<TValues>[];
  readonly translations: Translations['form'];
  readonly values: TValues;
};

export const validateFields = <TValues extends Record<string, unknown>>({
  leafFields,
  translations,
  values,
}: ValidateFieldsArgs<TValues>) => {
  const errors: FieldErrors<TValues> = {};

  for (const field of leafFields) {
    const error = validateField({
      field,
      translations,
      value: values[field.accessor],
    });
    if (error) {
      errors[field.accessor] = error;
    }
  }

  return errors;
};
