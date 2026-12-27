import type { LeafFieldDef } from '#ui/components/Form/Form.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { validateNumberValue } from './validateNumberValue.util';
import { validateStringValue } from './validateStringValue.util';

type ValidateFieldArgs<TValues extends Record<string, unknown>> = {
  readonly field: LeafFieldDef<TValues>;
  readonly translations: Translations['form'];
  readonly value: unknown;
};

export const validateField = <TValues extends Record<string, unknown>>({
  field,
  translations,
  value,
}: ValidateFieldArgs<TValues>) => {
  if (Number.isNaN(value)) return translations.notANumber(field.label);

  const validation = field.clientValidation;
  if (!validation) return;

  const message = validation.message ?? translations.invalid(field.label);
  const isUnticked =
    value === false && field.type === 'boolean' && field.variant !== 'toggle';
  const isEmpty =
    isUnticked ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0);

  if (isEmpty && validation.required) {
    return validation.message ?? translations.required(field.label);
  }

  if (isEmpty) return;

  if (typeof value === 'string') {
    return validateStringValue({ message, validation, value });
  }

  if (typeof value === 'number') {
    return validateNumberValue({ message, validation, value });
  }
};
