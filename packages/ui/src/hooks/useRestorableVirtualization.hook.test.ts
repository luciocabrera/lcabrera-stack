// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import type { RestoredScroll } from './useRestorableVirtualization.hook';

import { useRestorableVirtualization } from './useRestorableVirtualization.hook';

describe('useRestorableVirtualization', () => {
  it('draws a restored position at once, and then follows the scroll again', async () => {
    const container = document.createElement('div');
    const containerRef = { current: container };
    const { rerender, result } = renderHook(
      ({ restoredScroll }: { readonly restoredScroll?: RestoredScroll }) =>
        useRestorableVirtualization({
          containerRef,
          itemHeight: 50,
          overscan: 3,
          restoredScroll,
          totalItems: 100,
        }),
      { initialProps: {} },
    );

    rerender({ restoredScroll: { top: 1000 } });

    expect(result.current.startIndex).toBe(17);

    await act(async () => {
      container.scrollTop = 250;
      container.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
    });

    expect(result.current.startIndex).toBe(2);
  });
});
