// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import { useScrollBarWidth } from './useScrollBarWidth.hook';

type Layout = {
  readonly clientWidth: number;
  readonly gutter?: string;
  readonly scrollHeight: number;
};

const FITS: Layout = { clientWidth: 400, scrollHeight: 300 };

const OVERFLOWS: Layout = { clientWidth: 385, scrollHeight: 301 };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type RenderRegionArgs = {
  readonly isEnabled?: boolean;
  readonly layout: Layout;
};

const renderRegion = ({
  isEnabled = true,
  layout: initial,
}: RenderRegionArgs) => {
  const observer = stubResizeObserver();
  const element = document.createElement('div');
  const layout = { current: initial };

  Object.defineProperties(element, {
    clientHeight: { get: () => 300 },
    clientWidth: { get: () => layout.current.clientWidth },
    offsetWidth: { get: () => 400 },
    scrollHeight: { get: () => layout.current.scrollHeight },
  });
  vi.spyOn(globalThis, 'getComputedStyle').mockImplementation(() =>
    Object.assign(document.createElement('div').style, {
      scrollbarGutter: layout.current.gutter ?? 'auto',
    }),
  );

  const { rerender, result } = renderHook(
    (props: { readonly isEnabled: boolean }) =>
      useScrollBarWidth({ ...props, ref: { current: element } }),
    { initialProps: { isEnabled } },
  );

  const changeTo = async (next: Layout) => {
    await waitFor(() => expect(observer.callbacks).not.toHaveLength(0));
    layout.current = next;
    observer.resize();
  };

  return { changeTo, observer, rerender, result };
};

describe('useScrollBarWidth', () => {
  it.each([200, 300])(
    'knows no width while content %j high fits',
    async (scrollHeight) => {
      const layout = { ...FITS, scrollHeight };
      const { changeTo, result } = renderRegion({ layout });

      await changeTo(layout);

      expect(result.current).toBeUndefined();
    },
  );

  it('gives the width of the bar once the content overflows', async () => {
    const { result } = renderRegion({ layout: OVERFLOWS });

    await waitFor(() => expect(result.current).toBe(15));
  });

  it('gives the width of one bar while the room is kept on both edges, also after the bar has gone', async () => {
    const { changeTo, result } = renderRegion({ layout: OVERFLOWS });

    await waitFor(() => expect(result.current).toBe(15));
    await changeTo({
      clientWidth: 380,
      gutter: 'stable both-edges',
      scrollHeight: 300,
    });

    expect(result.current).toBe(10);
  });

  it('gives zero for a bar that takes no room', async () => {
    const { result } = renderRegion({
      layout: { clientWidth: 400, scrollHeight: 301 },
    });

    await waitFor(() => expect(result.current).toBe(0));
  });

  it('forgets the width once it is turned off', async () => {
    const { rerender, result } = renderRegion({ layout: OVERFLOWS });
    await waitFor(() => expect(result.current).toBe(15));

    rerender({ isEnabled: false });

    expect(result.current).toBeUndefined();
  });

  it('measures nothing while it is off', async () => {
    const { observer, result } = renderRegion({
      isEnabled: false,
      layout: OVERFLOWS,
    });

    await Promise.resolve();

    expect(observer.callbacks).toHaveLength(0);
    expect(result.current).toBeUndefined();
  });
});
