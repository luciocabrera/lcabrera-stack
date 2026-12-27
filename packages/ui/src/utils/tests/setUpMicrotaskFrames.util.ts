import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vite-plus/test';

export const setUpMicrotaskFrames = () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      queueMicrotask(() => {
        callback(0);
      });

      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
};
