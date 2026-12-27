import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

import { useReadFormValues } from './useReadFormValues.hook';

export const useReadFormConfirmation = () => {
  const { metaStore } = useFormContextValue();
  const readValues = useReadFormValues();

  return () => metaStore.get().toConfirmation?.(readValues());
};
