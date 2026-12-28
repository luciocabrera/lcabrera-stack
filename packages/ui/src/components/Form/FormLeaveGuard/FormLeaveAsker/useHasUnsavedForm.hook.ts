import { useSyncExternalStore } from 'react';

import type { FormLeaveSource } from '../FormLeaveGuard.types';

const isServerUnsaved = () => false;

export const useHasUnsavedForm = (sources: readonly FormLeaveSource[]) => {
  const subscribe = (callback: () => void) => {
    const unsubscribes = sources.map((source) => source.subscribe(callback));

    return () => {
      for (const unsubscribe of unsubscribes) unsubscribe();
    };
  };

  return useSyncExternalStore(
    subscribe,
    () => sources.some((source) => source.isUnsaved()),
    isServerUnsaved,
  );
};
