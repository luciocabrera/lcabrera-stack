import { useSyncExternalStore } from 'react';

import type { FormLeaveSource } from '../FormLeaveGuard.types';

const SEPARATOR = ' ';

const getNothing = () => '';

export const useUnsavedFormIds = (sources: readonly FormLeaveSource[]) => {
  const subscribe = (callback: () => void) => {
    const unsubscribes = sources.map((source) => source.subscribe(callback));

    return () => {
      for (const unsubscribe of unsubscribes) unsubscribe();
    };
  };

  const getSnapshot = () =>
    sources
      .filter((source) => source.isUnsaved())
      .map(({ formId }) => formId)
      .join(SEPARATOR);

  return useSyncExternalStore(subscribe, getSnapshot, getNothing)
    .split(SEPARATOR)
    .filter(Boolean);
};
