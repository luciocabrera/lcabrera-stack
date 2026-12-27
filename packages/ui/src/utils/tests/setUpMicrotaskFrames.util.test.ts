// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vite-plus/test';

import { setUpMicrotaskFrames } from './setUpMicrotaskFrames.util';

describe('setUpMicrotaskFrames', () => {
  setUpMicrotaskFrames();

  it('runs a frame in the next microtask', async () => {
    const onFrame = vi.fn();

    expect(requestAnimationFrame(onFrame)).toBe(1);
    expect(onFrame).not.toHaveBeenCalled();

    await Promise.resolve();

    expect(onFrame).toHaveBeenCalledExactlyOnceWith(0);
    expect(() => {
      cancelAnimationFrame(1);
    }).not.toThrow();
  });
});
