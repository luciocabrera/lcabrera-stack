import { useEffect } from 'react';

import { useIsFormSubmitting } from '#ui/components/Form/hooks/useIsFormSubmitting.hook';

const askBeforeUnload = (event: BeforeUnloadEvent) => {
  event.preventDefault();
};

export const useAskBeforeUnload = () => {
  const isSubmitting = useIsFormSubmitting();

  useEffect(() => {
    if (isSubmitting) return;

    globalThis.addEventListener('beforeunload', askBeforeUnload);

    return () => {
      globalThis.removeEventListener('beforeunload', askBeforeUnload);
    };
  }, [isSubmitting]);
};
