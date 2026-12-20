import { useSyncExternalStore } from 'react';

type UseIsDeviceDarkArgs = {
  readonly isFollowingDevice: boolean;
};

const getDarkQuery = () =>
  globalThis.matchMedia === undefined
    ? undefined
    : globalThis.matchMedia('(prefers-color-scheme: dark)');

const subscribe = (onChange: () => void) => {
  const darkQuery = getDarkQuery();

  darkQuery?.addEventListener('change', onChange);

  return () => darkQuery?.removeEventListener('change', onChange);
};

const isDeviceDark = () => getDarkQuery()?.matches === true;

const isAssumedDark = () => false;

const unsubscribe = () => undefined;

const subscribeToNothing = () => unsubscribe;

export const useIsDeviceDark = ({ isFollowingDevice }: UseIsDeviceDarkArgs) =>
  useSyncExternalStore(
    isFollowingDevice ? subscribe : subscribeToNothing,
    isFollowingDevice ? isDeviceDark : isAssumedDark,
    isAssumedDark,
  );
