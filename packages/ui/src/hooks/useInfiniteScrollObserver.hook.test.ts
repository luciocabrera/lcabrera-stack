// @vitest-environment jsdom

import type { RefObject } from 'react';

import { renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { createIntersectionObserverFake } from '#ui/utils/tests/createIntersectionObserverFake.util';

import { useInfiniteScrollObserver } from './useInfiniteScrollObserver.hook';

const observer = createIntersectionObserverFake();

const createRef = (): RefObject<HTMLElement | null> => ({
  current: document.createElement('div'),
});

const createSizedRef = ({
  clientHeight,
  scrollHeight,
}: {
  readonly clientHeight: number;
  readonly scrollHeight: number;
}): RefObject<HTMLElement | null> => {
  const element = document.createElement('div');
  Object.defineProperties(element, {
    clientHeight: { value: clientHeight },
    scrollHeight: { value: scrollHeight },
  });
  return { current: element };
};

beforeEach(() => {
  observer.install();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useInfiniteScrollObserver', () => {
  it('calls onReachEnd when the sentinel intersects', () => {
    const onReachEnd = vi.fn();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd,
        rootRef: createRef(),
        sentinelRef: createRef(),
        threshold: 50,
      });
    });

    expect(observer.observe).toHaveBeenCalledOnce();
    observer.trigger(true);
    expect(onReachEnd).toHaveBeenCalledOnce();
  });

  it('does not call onReachEnd when the sentinel is not intersecting', () => {
    const onReachEnd = vi.fn();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd,
        rootRef: createRef(),
        sentinelRef: createRef(),
        threshold: 50,
      });
    });

    observer.trigger(false);
    expect(onReachEnd).not.toHaveBeenCalled();
  });

  it('expresses the threshold as the bottom rootMargin', () => {
    const rootRef = createRef();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd: vi.fn(),
        rootRef,
        sentinelRef: createRef(),
        threshold: 120,
      });
    });

    expect(observer.readOptions()).toStrictEqual({
      root: rootRef.current,
      rootMargin: '0px 0px 120px 0px',
    });
  });

  it('observes against whatever scrolls when given no root', () => {
    const onReachEnd = vi.fn();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd,
        sentinelRef: createRef(),
        threshold: 120,
      });
    });

    expect(observer.readOptions()).toStrictEqual({
      root: undefined,
      rootMargin: '0px 0px 120px 0px',
      scrollMargin: '0px 0px 120px 0px',
    });

    observer.trigger(true);
    expect(onReachEnd).toHaveBeenCalledOnce();
  });

  it('does not observe when disabled', () => {
    const onReachEnd = vi.fn();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: false,
        onReachEnd,
        rootRef: createRef(),
        sentinelRef: createRef(),
        threshold: 50,
      });
    });

    expect(observer.observe).not.toHaveBeenCalled();
  });

  it('does not observe when the refs are empty', () => {
    const emptyRef = {
      current: undefined,
    } as unknown as RefObject<HTMLElement | null>;

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd: vi.fn(),
        rootRef: emptyRef,
        sentinelRef: emptyRef,
        threshold: 50,
      });
    });

    expect(observer.observe).not.toHaveBeenCalled();
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd: vi.fn(),
        rootRef: createRef(),
        sentinelRef: createRef(),
        threshold: 50,
      });
    });

    unmount();

    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('does not recreate the observer when only onReachEnd changes', () => {
    const rootRef = createRef();
    const sentinelRef = createRef();
    const latestOnReachEnd = vi.fn();

    const { rerender } = renderHook(
      ({ onReachEnd }: { readonly onReachEnd: () => void }) => {
        useInfiniteScrollObserver({
          isEnabled: true,
          onReachEnd,
          rootRef,
          sentinelRef,
          threshold: 50,
        });
      },
      { initialProps: { onReachEnd: vi.fn() } },
    );

    expect(observer.observe).toHaveBeenCalledOnce();

    rerender({ onReachEnd: latestOnReachEnd });

    expect(observer.disconnect).not.toHaveBeenCalled();
    expect(observer.observe).toHaveBeenCalledOnce();

    observer.trigger(true);
    expect(latestOnReachEnd).toHaveBeenCalledOnce();
  });

  it('fetches to fill an under-filled container by default (shouldFetchToFill omitted)', () => {
    const onReachEnd = vi.fn();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd,
        rootRef: createSizedRef({ clientHeight: 300, scrollHeight: 32 }),
        sentinelRef: createRef(),
        threshold: 50,
      });
    });

    observer.trigger(true);
    expect(onReachEnd).toHaveBeenCalledOnce();
  });

  it.each([{ scrollHeight: 32 }, { scrollHeight: 300 }])(
    'does not fetch to fill a container of 300 px whose content takes $scrollHeight px when shouldFetchToFill is false',
    ({ scrollHeight }) => {
      const onReachEnd = vi.fn();

      renderHook(() => {
        useInfiniteScrollObserver({
          isEnabled: true,
          onReachEnd,
          rootRef: createSizedRef({ clientHeight: 300, scrollHeight }),
          sentinelRef: createRef(),
          shouldFetchToFill: false,
          threshold: 50,
        });
      });

      observer.trigger(true);
      expect(onReachEnd).not.toHaveBeenCalled();
    },
  );

  it('fetches on a real overflow bottom even when shouldFetchToFill is false', () => {
    const onReachEnd = vi.fn();

    renderHook(() => {
      useInfiniteScrollObserver({
        isEnabled: true,
        onReachEnd,
        rootRef: createSizedRef({ clientHeight: 300, scrollHeight: 1600 }),
        sentinelRef: createRef(),
        shouldFetchToFill: false,
        threshold: 50,
      });
    });

    observer.trigger(true);
    expect(onReachEnd).toHaveBeenCalledOnce();
  });

  it('does nothing when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const onReachEnd = vi.fn();

    expect(() => {
      renderHook(() => {
        useInfiniteScrollObserver({
          isEnabled: true,
          onReachEnd,
          rootRef: createRef(),
          sentinelRef: createRef(),
          threshold: 50,
        });
      });
    }).not.toThrow();

    expect(onReachEnd).not.toHaveBeenCalled();
  });
});
