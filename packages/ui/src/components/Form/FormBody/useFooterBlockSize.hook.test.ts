// @vitest-environment jsdom

import type { RenderHookResult } from '@testing-library/react';

import { act, renderHook } from '@testing-library/react';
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

type Rendered = RenderHookResult<ReturnType<typeof useFooterBlockSize>, void>;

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

  return footer;
};

type AttachArgs = {
  readonly footer: HTMLElement;
  readonly rendered: Rendered;
};

const detachments: (() => void)[] = [];

const attach = ({ footer, rendered }: AttachArgs) => {
  act(() => {
    const detachment = rendered.result.current.ref(footer);

    if (detachment) detachments.push(detachment);
  });
};

const detach = () => {
  act(() => {
    detachments.shift()?.();
  });
};

const renderAttached = (footer: HTMLElement) => {
  const rendered = renderHook(() => useFooterBlockSize());
  attach({ footer, rendered });

  return rendered;
};

const renderObserved = () => {
  stubObserver();

  return renderAttached(createFooter(57));
};

const report = (entries: readonly Entry[]) => {
  act(() => {
    for (const { callback } of observers) callback(entries);
  });
};

afterEach(() => {
  observers.length = 0;
  detachments.length = 0;
  vi.unstubAllGlobals();
});

describe('useFooterBlockSize', () => {
  it('is zero while there is no footer to measure', () => {
    stubObserver();

    const { result } = renderHook(() => useFooterBlockSize());

    expect(result.current.blockSize).toBe(0);
    expect(result.current.footer).toBeUndefined();
    expect(observers).toHaveLength(0);
  });

  it('measures the footer once it is attached, and observes it', () => {
    stubObserver();
    const footer = createFooter(57);

    const { result } = renderAttached(footer);

    expect(result.current.blockSize).toBe(57);
    expect(result.current.footer).toBe(footer);
    expect(observers[0]?.observe).toHaveBeenCalledExactlyOnceWith(footer);
  });

  it('takes the border-box block size each resize reports', () => {
    const { result } = renderObserved();
    report([{ borderBoxSize: [{ blockSize: 80.5 }] }]);

    expect(result.current.blockSize).toBe(80.5);
  });

  it('measures the footer again when a resize reports no box size', () => {
    const { result } = renderObserved();
    report([{ borderBoxSize: [{ blockSize: 80.5 }] }]);
    report([{ borderBoxSize: [] }]);

    expect(result.current.blockSize).toBe(57);
  });

  it('keeps the same ref across renders, so the footer is not attached again', () => {
    const { rerender, result } = renderObserved();
    const { ref } = result.current;
    rerender();

    expect(result.current.ref).toBe(ref);
    expect(observers).toHaveLength(1);
  });

  it('measures nothing when it is handed no element', () => {
    stubObserver();
    const { result } = renderHook(() => useFooterBlockSize());

    act(() => {
      expect(result.current.ref(null)).toBeUndefined();
    });

    expect(result.current.blockSize).toBe(0);
    expect(observers).toHaveLength(0);
  });

  it('keeps the first measure where there is no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);

    const { result } = renderAttached(createFooter(57));

    expect(result.current.blockSize).toBe(57);
  });

  it('returns to zero and stops observing when the footer is detached', () => {
    const rendered = renderObserved();
    report([{ borderBoxSize: [{ blockSize: 80.5 }] }]);
    detach();

    expect(rendered.result.current.blockSize).toBe(0);
    expect(rendered.result.current.footer).toBeUndefined();
    expect(observers[0]?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('returns to zero for a detached footer where there is no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const rendered = renderAttached(createFooter(57));
    detach();

    expect(rendered.result.current.blockSize).toBe(0);
  });

  it('measures and observes a footer attached again after it was detached', () => {
    const rendered = renderObserved();
    detach();
    const footer = createFooter(64);
    attach({ footer, rendered });

    expect(rendered.result.current.blockSize).toBe(64);
    expect(observers).toHaveLength(2);
    expect(observers[1]?.observe).toHaveBeenCalledExactlyOnceWith(footer);
    expect(observers[1]?.disconnect).not.toHaveBeenCalled();

    report([{ borderBoxSize: [{ blockSize: 72 }] }]);

    expect(rendered.result.current.blockSize).toBe(72);
  });
});
