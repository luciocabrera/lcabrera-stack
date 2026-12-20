import { useEffect, useId } from 'react';

import {
  useFocusInvalidField,
  useSetFieldValue,
} from '#ui/components/Form/contexts/FormContext/actions';
import {
  useGetAccessorToFocus,
  useGetFieldError,
  useGetFieldValue,
  useGetFormMode,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { getFieldPartIds } from '#ui/components/Form/FormFieldChrome/utils/getFieldPartIds.util';

type UseFormFieldArgs<TValues extends Record<string, unknown>> = {
  readonly accessor: keyof TValues & string;
  readonly description?: string;
  readonly disabled?: boolean;
};

export const useFormField = <TValues extends Record<string, unknown>>({
  accessor,
  description,
  disabled,
}: UseFormFieldArgs<TValues>) => {
  const fieldId = useId();
  const mode = useGetFormMode();
  const value = useGetFieldValue<TValues>(accessor);
  const error = useGetFieldError<TValues>(accessor);
  const setFieldValue = useSetFieldValue<TValues>();
  const focusInvalidField = useFocusInvalidField();
  const isFocusRequested = useGetAccessorToFocus() === accessor;

  useEffect(() => {
    if (isFocusRequested) focusInvalidField(fieldId);
  }, [fieldId, focusInvalidField, isFocusRequested]);

  const { descriptionId, errorId, labelId } = getFieldPartIds(fieldId);
  const describedByDescription = description ? descriptionId : undefined;
  const describedBy = error ? errorId : describedByDescription;

  return {
    ariaProps: {
      'aria-describedby': describedBy,
      'aria-invalid': error ? true : undefined,
    },
    error,
    fieldId,
    isDisabled: mode === 'view' || Boolean(disabled),
    labelId,
    setValue: (next: unknown) => setFieldValue({ accessor, value: next }),
    value,
  };
};
