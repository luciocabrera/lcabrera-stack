/**
 * Puts a ResizeObserver a test fires by hand in place of the global, since jsdom lays nothing out and never reports a resize.
 */

import { act } from '@testing-library/react';
import { vi } from 'vite-plus/test';

export const stubResizeObserver = () => {
  const callbacks: (() => void)[] = [];

  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect = vi.fn();
      public observe = vi.fn();
      public unobserve = vi.fn();

      public constructor(callback: () => void) {
        callbacks.push(callback);
      }
    },
  );

  const resize = () => {
    act(() => {
      for (const callback of callbacks) callback();
    });
  };

  return { callbacks, resize };
};
