import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

export const useReadFormValues = <
  TValues extends Record<string, unknown>,
>() => {
  const { fieldsStore } = useFormContextValue<TValues>();

  return () => fieldsStore.get().values;
};
