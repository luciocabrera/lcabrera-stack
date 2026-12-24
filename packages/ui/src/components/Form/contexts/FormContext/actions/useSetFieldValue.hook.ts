import type { FieldErrors } from '#ui/components/Form/Form.types';

import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

type SetFieldValueArgs<TValues extends Record<string, unknown>> = {
  readonly accessor: keyof TValues & string;
  readonly value: unknown;
};

export const useSetFieldValue = <TValues extends Record<string, unknown>>() => {
  const { fieldsStore, metaStore } = useFormContextValue<TValues>();

  return ({ accessor, value }: SetFieldValueArgs<TValues>) => {
    const state = fieldsStore.get();
    const { onValuesChange } = metaStore.get();
    const errors = {
      ...state.errors,
      [accessor]: undefined,
    } as FieldErrors<TValues>;
    const values = { ...state.values, [accessor]: value } as TValues;

    fieldsStore.set({ errors, isErrorFocusPending: false, values });

    if (Object.is(state.values[accessor], value)) return;

    onValuesChange?.({ changedAccessor: accessor, values });
  };
};
