import type { FieldErrors } from '#ui/components/Form/Form.types';

import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

export const useSetFormValues = <TValues extends Record<string, unknown>>() => {
  const { fieldsStore } = useFormContextValue<TValues>();

  return (next: Partial<TValues>) => {
    const state = fieldsStore.get();
    const errors = Object.fromEntries(
      Object.entries(state.errors).filter(
        ([accessor]) => !Object.hasOwn(next, accessor),
      ),
    ) as FieldErrors<TValues>;
    const values = { ...state.values, ...next };

    fieldsStore.set({ errors, isErrorFocusPending: false, values });
  };
};
