import { useEffect, useEffectEvent } from 'react';
import { useFetchers, useNavigation } from 'react-router';

import type { FormLeaveSource } from '#ui/components/Form/FormLeaveGuard/FormLeaveGuard.types';

export const useAskBeforeUnload = (sources: readonly FormLeaveSource[]) => {
  const { formData } = useNavigation();
  const fetchers = useFetchers();
  const sentFormIds = new Set([
    formData?.get('formId'),
    ...fetchers.filter(({ state }) => state !== 'idle').map(({ key }) => key),
  ]);

  const handleBeforeUnload = useEffectEvent((event: BeforeUnloadEvent) => {
    const isLosingChanges = sources.some(
      ({ formId, isUnsaved }) => !sentFormIds.has(formId) && isUnsaved(),
    );

    if (isLosingChanges) event.preventDefault();
  });

  useEffect(() => {
    const ask = (event: BeforeUnloadEvent) => {
      handleBeforeUnload(event);
    };

    globalThis.addEventListener('beforeunload', ask);

    return () => {
      globalThis.removeEventListener('beforeunload', ask);
    };
  }, []);
};
