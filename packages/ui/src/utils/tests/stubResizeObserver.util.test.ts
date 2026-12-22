// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { stubResizeObserver } from './stubResizeObserver.util';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('stubResizeObserver', () => {
  it('collects the callback of every observer created after it', () => {
    const { callbacks } = stubResizeObserver();
    const first = vi.fn();
    const second = vi.fn();

    new ResizeObserver(first).observe(document.body);
    new ResizeObserver(second).disconnect();

    expect(callbacks).toEqual([first, second]);
  });

  it('runs every collected callback on resize', () => {
    const { resize } = stubResizeObserver();
    const first = vi.fn();
    const second = vi.fn();

    new ResizeObserver(first).unobserve(document.body);
    new ResizeObserver(second);
    resize();

    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });
});
