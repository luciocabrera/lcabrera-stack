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
  const latestRef: { current: undefined | Watch } = { current: undefined };
  const watched = new Set<Watch>();
  const disconnect = vi.fn<() => void>();
  const observe = vi.fn<(target: Element) => void>();

  class FakeIntersectionObserver {
    readonly #watch: Watch;

    constructor(
      ...[callback, options]: readonly [
        ObserverCallback,
        IntersectionObserverInit?,
      ]
    ) {
      this.#watch = { callback, options };
      latestRef.current = this.#watch;
    }

    disconnect() {
      watched.delete(this.#watch);
      disconnect();
    }

    observe(target: Element) {
      watched.add(this.#watch);
      observe(target);
    }
  }

  return {
    disconnect,
    install: () => {
      latestRef.current = undefined;
      watched.clear();
      vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    },
    observe,
    readOptions: () => latestRef.current?.options,
    trigger: (isIntersecting: boolean) => {
      for (const { callback } of watched) {
        callback([{ isIntersecting } as IntersectionObserverEntry]);
      }
    },
    watchedRoots: () => [...watched].map(({ options }) => options?.root),
  };
};
