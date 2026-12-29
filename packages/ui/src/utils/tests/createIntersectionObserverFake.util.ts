/**
 * An IntersectionObserver a test fires by hand, since jsdom lays nothing out and never reports an intersection.
 */

import { vi } from 'vite-plus/test';

type ObserverCallback = (entries: readonly IntersectionObserverEntry[]) => void;

type Watch = {
  readonly callback: ObserverCallback;
  readonly options: IntersectionObserverInit | undefined;
};

export const createIntersectionObserverFake = () => {
  const watchRef: { current: undefined | Watch } = { current: undefined };
  const disconnect = vi.fn();
  const observe = vi.fn();

  class FakeIntersectionObserver {
    disconnect = disconnect;

    observe = observe;

    constructor(
      ...args: readonly [ObserverCallback, IntersectionObserverInit?]
    ) {
      const [callback, options] = args;
      watchRef.current = { callback, options };
    }
  }

  return {
    disconnect,
    install: () => {
      watchRef.current = undefined;
      vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    },
    observe,
    readOptions: () => watchRef.current?.options,
    trigger: (isIntersecting: boolean) => {
      watchRef.current?.callback([
        { isIntersecting } as IntersectionObserverEntry,
      ]);
    },
  };
};
