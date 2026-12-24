// @vitest-environment jsdom

import type { RefObject } from 'react';

import { act, renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useFooterBlockSize } from './useFooterBlockSize.hook';

type Entry = {
  readonly borderBoxSize: readonly { readonly blockSize: number }[];
};

type Observer = {
  readonly callback: (entries: readonly Entry[]) => void;
  readonly disconnect: ReturnType<typeof vi.fn>;
  readonly observe: ReturnType<typeof vi.fn>;
};

const observers: Observer[] = [];

const stubObserver = () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect = vi.fn();
      public observe = vi.fn();

      public constructor(callback: Observer['callback']) {
        observers.push({
          callback,
          disconnect: this.disconnect,
          observe: this.observe,
        });
      }
    },
  );
};

const createFooter = (offsetHeight: number) => {
  const footer = document.createElement('div');

  Object.defineProperty(footer, 'offsetHeight', { value: offsetHeight });

  return { current: footer } as RefObject<HTMLElement | null>;
};

const renderObserved = () => {
  stubObserver();
  const ref = createFooter(57);

  return renderHook(() => useFooterBlockSize({ ref }));
};

const report = (entries: readonly Entry[]) => {
  act(() => {
    for (const { callback } of observers) callback(entries);
  });
};

afterEach(() => {
  observers.length = 0;
  vi.unstubAllGlobals();
});

describe('useFooterBlockSize', () => {
  it('is zero while there is no footer to measure', () => {
    stubObserver();

    const { result } = renderHook(() =>
      useFooterBlockSize({ ref: createRef<HTMLElement>() }),
    );

    expect(result.current).toBe(0);
    expect(observers).toHaveLength(0);
  });

  it('measures the footer before the first paint, and observes it', () => {
    stubObserver();
    const ref = createFooter(57);

    const { result } = renderHook(() => useFooterBlockSize({ ref }));

    expect(result.current).toBe(57);
    expect(observers[0]?.observe).toHaveBeenCalledExactlyOnceWith(ref.current);
  });

  it('takes the border-box block size each resize reports', () => {
    const { result } = renderObserved();
    report([{ borderBoxSize: [{ blockSize: 80.5 }] }]);

    expect(result.current).toBe(80.5);
  });

  it('measures the footer again when a resize reports no box size', () => {
    const { result } = renderObserved();
    report([{ borderBoxSize: [{ blockSize: 80.5 }] }]);
    report([{ borderBoxSize: [] }]);

    expect(result.current).toBe(57);
  });

  it('stops observing when it unmounts', () => {
    const { unmount } = renderObserved();
    unmount();

    expect(observers[0]?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('keeps the first measure where there is no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);

    const { result } = renderHook(() =>
      useFooterBlockSize({ ref: createFooter(57) }),
    );

    expect(result.current).toBe(57);
  });
});
