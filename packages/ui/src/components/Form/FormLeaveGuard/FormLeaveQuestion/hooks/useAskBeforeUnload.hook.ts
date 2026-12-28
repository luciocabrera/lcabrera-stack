import { useEffect } from 'react';
import { useFetchers, useNavigation } from 'react-router';

const askBeforeUnload = (event: BeforeUnloadEvent) => {
  event.preventDefault();
};

export const useAskBeforeUnload = (unsavedFormIds: readonly string[]) => {
  const navigation = useNavigation();
  const fetchers = useFetchers();
  const sentFormId =
    navigation.state === 'submitting' && navigation.formData?.get('formId');
  const isLosingChanges = unsavedFormIds.some(
    (formId) =>
      formId !== sentFormId && fetchers.every(({ key }) => key !== formId),
  );

  useEffect(() => {
    if (!isLosingChanges) return;

    globalThis.addEventListener('beforeunload', askBeforeUnload);

    return () => {
      globalThis.removeEventListener('beforeunload', askBeforeUnload);
    };
  }, [isLosingChanges]);
};
