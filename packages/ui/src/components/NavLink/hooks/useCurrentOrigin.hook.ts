import { useSyncExternalStore } from 'react';

const unsubscribe = () => undefined;

const subscribeToNothing = () => unsubscribe;

const getOrigin = () => globalThis.location.origin;

const getServerOrigin = () => undefined;

export const useCurrentOrigin = () =>
  useSyncExternalStore(subscribeToNothing, getOrigin, getServerOrigin);
