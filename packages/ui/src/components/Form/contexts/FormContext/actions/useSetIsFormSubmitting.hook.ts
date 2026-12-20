import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

export const useSetIsFormSubmitting = () => {
  const { metaStore } = useFormContextValue();

  return (isSubmitting: boolean) => {
    metaStore.set({ isSubmitting });
  };
};
