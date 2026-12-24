import { useSyncExternalStore } from 'react';

import { isInLastViewport } from './utils/isInLastViewport.util';

const subscribe = (onStoreChange: () => void) => {
  const controller = new AbortController();
  let frameId: number | undefined;

  const scheduleChange = () => {
    if (frameId !== undefined) return;

    frameId = globalThis.requestAnimationFrame(() => {
      frameId = undefined;
      onStoreChange();
    });
  };

  const options = { passive: true, signal: controller.signal };

  globalThis.addEventListener('scroll', scheduleChange, options);
  globalThis.addEventListener('resize', scheduleChange, options);

  return () => {
    controller.abort();

    if (frameId !== undefined) globalThis.cancelAnimationFrame(frameId);
  };
};

const isDocumentInLastViewport = () =>
  isInLastViewport({
    documentHeight: document.documentElement.scrollHeight,
    scrollTop: globalThis.scrollY,
    viewportHeight: globalThis.innerHeight,
  });

const isServerInLastViewport = () => false;

export const useIsInLastViewport = () =>
  useSyncExternalStore(
    subscribe,
    isDocumentInLastViewport,
    isServerInLastViewport,
  );
