import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

export const useReadFormConfirmation = () => {
  const { fieldsStore, metaStore } = useFormContextValue();

  return () => metaStore.get().toConfirmation?.(fieldsStore.get().values);
};
