import { afterEach, beforeEach, vi } from 'vite-plus/test';

/** Runs an animation frame at once, for a suite that checks what a frame did right after asking for it. */
export const setUpSyncFrames = () => {
  beforeEach(() => {
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });
};
