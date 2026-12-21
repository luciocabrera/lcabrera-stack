import { useSyncExternalStore } from 'react';

const unsubscribe = () => undefined;

const subscribeToNothing = () => unsubscribe;

const isClient = () => true;

const isServer = () => false;

export const useIsHydrated = () =>
  useSyncExternalStore(subscribeToNothing, isClient, isServer);
