import { useEffect } from 'react';

import { useSetIsFormSubmitting } from '#ui/components/Form/contexts/FormContext/actions';
import { useIsFormSubmitting } from '#ui/components/Form/hooks/useIsFormSubmitting.hook';

export const useSyncIsFormSubmitting = () => {
  const isSubmitting = useIsFormSubmitting();
  const setIsFormSubmitting = useSetIsFormSubmitting();

  useEffect(() => {
    setIsFormSubmitting(isSubmitting);
  }, [isSubmitting, setIsFormSubmitting]);
};
