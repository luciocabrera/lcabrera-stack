// @vitest-environment jsdom

import type { RefObject } from 'react';

import { act, renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useIsFormEndBelowFold } from './useIsFormEndBelowFold.hook';

type Entry = {
  readonly boundingClientRect: { readonly top: number };
  readonly isIntersecting: boolean;
  readonly rootBounds: null | { readonly top: number };
};

type MountArgs = {
  readonly endTop: number;
  readonly host?: HTMLElement;
  readonly scrollerBottom?: number;
};

type Observer = {
  readonly callback: (entries: readonly Entry[]) => void;
  readonly disconnect: ReturnType<typeof vi.fn>;
  readonly observe: ReturnType<typeof vi.fn>;
  readonly options: IntersectionObserverInit | undefined;
};

type PlaceAtArgs = {
  readonly element: Element;
  readonly top: number;
};

const VIEWPORT_HEIGHT = 900;

const observers: Observer[] = [];

const stubObserver = () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      public disconnect = vi.fn();
      public observe = vi.fn();

      public constructor(
        ...[callback, options]: readonly [
          Observer['callback'],
          IntersectionObserverInit?,
        ]
      ) {
        observers.push({
          callback,
          disconnect: this.disconnect,
          observe: this.observe,
          options,
        });
      }
    },
  );
};

const placeAt = ({ element, top }: PlaceAtArgs) => {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ height: 0, width: 300, x: 0, y: top }),
  );
};

const mount = ({ endTop, host = document.body, scrollerBottom }: MountArgs) => {
  const scroller = document.createElement('div');
  const form = document.createElement('form');
  const end = document.createElement('div');

  if (scrollerBottom !== undefined) {
    scroller.style.overflowY = 'auto';
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ height: scrollerBottom, width: 300, x: 0, y: 0 }),
    );
  }

  form.append(end);
  scroller.append(form);
  host.append(scroller);
  placeAt({ element: end, top: endTop });

  const ref = { current: end } as RefObject<HTMLElement | null>;

  return {
    scroller,
    ...renderHook(() => useIsFormEndBelowFold({ endRef: ref })),
  };
};

const report = (entry: Entry) => {
  act(() => {
    for (const { callback } of observers) callback([entry]);
  });
};

afterEach(() => {
  observers.length = 0;
  document.body.replaceChildren();
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useIsFormEndBelowFold', () => {
  it('is false while there is no end to watch', () => {
    stubObserver();

    const { result } = renderHook(() =>
      useIsFormEndBelowFold({ endRef: createRef<HTMLElement>() }),
    );

    expect(result.current).toBe(false);
    expect(observers).toHaveLength(0);
  });

  it('starts true when the end is within the fold margin of the viewport bottom, or below it', () => {
    stubObserver();
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(
      VIEWPORT_HEIGHT,
    );

    expect(
      [
        100,
        VIEWPORT_HEIGHT - 64,
        VIEWPORT_HEIGHT - 63,
        VIEWPORT_HEIGHT + 400,
      ].map((endTop) => mount({ endTop }).result.current),
    ).toEqual([false, false, true, true]);
  });

  it('measures against the nearest scroll container and observes within it', () => {
    stubObserver();

    const { result, scroller } = mount({ endTop: 500, scrollerBottom: 540 });

    expect(result.current).toBe(true);
    expect(observers[0]?.options).toEqual({
      root: scroller,
      rootMargin: '0px 0px -64px 0px',
    });
    expect(observers[0]?.observe).toHaveBeenCalledTimes(1);
  });

  it('observes within the viewport when no ancestor scrolls', () => {
    stubObserver();

    mount({ endTop: 100 });

    expect(observers[0]?.options?.root).toBeUndefined();
  });

  it('observes within the viewport when the document itself is the scroll container', () => {
    stubObserver();
    document.body.style.overflowY = 'auto';
    document.documentElement.style.overflowY = 'scroll';

    mount({ endTop: 100 });
    const { scroller } = mount({
      endTop: 100,
      host: document.documentElement,
    });
    scroller.remove();

    expect(observers.map(({ options }) => options?.root)).toEqual([
      undefined,
      undefined,
    ]);
  });

  it('is true only while the end is hidden below the fold', () => {
    stubObserver();

    const { result } = mount({ endTop: 100 });
    const states = (
      [
        {
          boundingClientRect: { top: 950 },
          isIntersecting: false,
          rootBounds: { top: 0 },
        },
        {
          boundingClientRect: { top: 400 },
          isIntersecting: true,
          rootBounds: { top: 0 },
        },
        {
          boundingClientRect: { top: -20 },
          isIntersecting: false,
          rootBounds: { top: 0 },
        },
        {
          boundingClientRect: { top: 0 },
          isIntersecting: false,
          rootBounds: { top: 0 },
        },
        {
          boundingClientRect: { top: 950 },
          isIntersecting: false,
          rootBounds: null,
        },
      ] as const
    ).map((entry) => {
      report(entry);

      return result.current;
    });

    expect(states).toEqual([true, false, false, false, true]);
  });

  it('stops observing when it unmounts', () => {
    stubObserver();

    const { unmount } = mount({ endTop: 100 });
    unmount();

    expect(observers[0]?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('stays false where there is no IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);

    expect(mount({ endTop: 2000 }).result.current).toBe(false);
  });
});
