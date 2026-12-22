// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import { useHasOverflowed } from './useHasOverflowed.hook';

type Heights = {
  readonly clientHeight: number;
  readonly scrollHeight: number;
};

const FITS: Heights = { clientHeight: 300, scrollHeight: 300 };

const OVERFLOWS: Heights = { clientHeight: 300, scrollHeight: 301 };

const SHORT: Heights = { clientHeight: 300, scrollHeight: 120 };

afterEach(() => {
  vi.unstubAllGlobals();
});

const renderRegion = (initial: Heights) => {
  const observer = stubResizeObserver();
  const element = document.createElement('div');
  const heights = { current: initial };

  Object.defineProperties(element, {
    clientHeight: { get: () => heights.current.clientHeight },
    scrollHeight: { get: () => heights.current.scrollHeight },
  });

  const { result } = renderHook(() =>
    useHasOverflowed({ ref: { current: element } }),
  );

  const resizeTo = async (next: Heights) => {
    await waitFor(() => expect(observer.callbacks).not.toHaveLength(0));
    heights.current = next;
    observer.resize();
  };

  return { resizeTo, result };
};

describe('useHasOverflowed', () => {
  it('reports no overflow before anything is measured', () => {
    const { result } = renderRegion(OVERFLOWS);

    expect(result.current).toBe(false);
  });

  it('reports overflow measured on mount', async () => {
    const { result } = renderRegion(OVERFLOWS);

    await waitFor(() => expect(result.current).toBe(true));
  });

  it.each([
    { heights: FITS, name: 'fits exactly' },
    { heights: SHORT, name: 'is shorter than a stretched box' },
  ])('reports no overflow while the content $name', async ({ heights }) => {
    const { resizeTo, result } = renderRegion(heights);

    await resizeTo(heights);

    expect(result.current).toBe(false);
  });

  it('reports overflow once a resize makes the content taller than the box', async () => {
    const { resizeTo, result } = renderRegion(FITS);

    await resizeTo(OVERFLOWS);

    expect(result.current).toBe(true);
  });

  it('keeps reporting overflow after the content fits again', async () => {
    const { resizeTo, result } = renderRegion(OVERFLOWS);

    await waitFor(() => expect(result.current).toBe(true));
    await resizeTo(FITS);

    expect(result.current).toBe(true);
  });

  it('observes nothing without an element', async () => {
    const { callbacks } = stubResizeObserver();

    const { result } = renderHook(() =>
      useHasOverflowed({ ref: { current: null } }),
    );

    await Promise.resolve();

    expect(callbacks).toHaveLength(0);
    expect(result.current).toBe(false);
  });
});
