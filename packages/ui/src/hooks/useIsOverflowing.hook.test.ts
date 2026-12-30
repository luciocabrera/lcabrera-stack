// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useIsOverflowing } from './useIsOverflowing.hook';

const observed = new Set<Element>();
const resizeCallbacks: (() => void)[] = [];

const stubSizes = () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public constructor(callback: () => void) {
        resizeCallbacks.push(callback);
      }

      public disconnect() {
        observed.clear();
      }

      public observe(element: Element) {
        observed.add(element);
      }
    },
  );
};

const renderRegion = () => {
  stubSizes();

  const element = document.createElement('div');
  const child = document.createElement('p');
  let contentHeight = 300;

  element.tabIndex = 0;
  element.append(child);
  document.body.append(element);
  Object.defineProperties(element, {
    clientHeight: { get: () => 300 },
    scrollHeight: { get: () => contentHeight },
  });

  const ref = { current: element };
  const { result, unmount } = renderHook(() => useIsOverflowing({ ref }));

  const growTo = (height: number) => {
    contentHeight = height;
    act(() => {
      resizeCallbacks.at(-1)?.();
    });
  };

  return { child, element, growTo, result, unmount };
};

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  observed.clear();
  resizeCallbacks.length = 0;
  vi.unstubAllGlobals();
});

describe('useIsOverflowing', () => {
  it('follows the content as it grows past the box and fits again', () => {
    const { growTo, result } = renderRegion();

    growTo(300);

    expect(result.current).toBe(false);

    growTo(301);

    expect(result.current).toBe(true);

    growTo(200);

    expect(result.current).toBe(false);
  });

  it('watches the box and each child, also one that comes or goes later', async () => {
    const { child, element } = renderRegion();

    expect(observed.size).toBe(2);
    expect(observed.has(element)).toBe(true);
    expect(observed.has(child)).toBe(true);

    const later = document.createElement('p');

    child.replaceWith(later);
    await Promise.resolve();

    expect(observed.size).toBe(2);
    expect(observed.has(element)).toBe(true);
    expect(observed.has(later)).toBe(true);
  });

  it('waits with an answer while the element has the focus', () => {
    const { element, growTo, result } = renderRegion();

    growTo(301);
    element.focus();
    growTo(300);

    expect(result.current).toBe(true);

    act(() => {
      element.blur();
    });

    expect(result.current).toBe(false);
  });

  it('stops watching when it unmounts', async () => {
    const { element, unmount } = renderRegion();
    const removeListener = vi.spyOn(element, 'removeEventListener');

    unmount();

    expect(observed.size).toBe(0);
    expect(removeListener).toHaveBeenCalledWith('blur', expect.any(Function));

    element.append(document.createElement('p'));
    await Promise.resolve();

    expect(observed.size).toBe(0);
  });

  it('answers no without an element, or without a ResizeObserver', () => {
    stubSizes();

    const { result } = renderHook(() =>
      useIsOverflowing({ ref: { current: null } }),
    );

    expect(result.current).toBe(false);
    expect(observed.size).toBe(0);

    vi.stubGlobal('ResizeObserver', undefined);

    const ref = { current: document.createElement('div') };

    expect(renderHook(() => useIsOverflowing({ ref })).result.current).toBe(
      false,
    );
  });
});
