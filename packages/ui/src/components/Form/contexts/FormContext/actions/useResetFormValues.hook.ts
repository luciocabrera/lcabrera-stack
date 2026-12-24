import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { getInitialValues } from '#ui/components/Form/utils/getInitialValues.util';

export const useResetFormValues = <
  TValues extends Record<string, unknown>,
>() => {
  const { fieldsStore, metaStore } = useFormContextValue<TValues>();

  return (next?: Partial<TValues>) => {
    const state = fieldsStore.get();
    const { leafFields } = metaStore.get();
    const values =
      next === undefined
        ? state.initialValues
        : getInitialValues({ initialValues: next, leafFields });

    fieldsStore.set({
      errors: {},
      initialValues: values,
      isErrorFocusPending: false,
      values,
    });
  };
};
