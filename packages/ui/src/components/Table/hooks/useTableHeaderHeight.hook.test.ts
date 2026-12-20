// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useTableHeaderHeight } from './useTableHeaderHeight.hook';

const HEADER_HEIGHT = 41;

const containerWithHeader = () => {
  const container = document.createElement('div');
  const table = document.createElement('table');

  table.append(document.createElement('thead'));
  container.append(table);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    function readHeight(this: HTMLElement) {
      return this.tagName === 'THEAD' ? HEADER_HEIGHT : 0;
    },
  );

  return { current: container };
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('useTableHeaderHeight', () => {
  it('measures the header inside the container unless told not to', async () => {
    const containerRef = containerWithHeader();
    const { result } = renderHook(() => useTableHeaderHeight({ containerRef }));

    await waitFor(() => {
      expect(result.current).toBe(HEADER_HEIGHT);
    });
  });

  it('measures nothing when it is off', async () => {
    const containerRef = containerWithHeader();
    const { result } = renderHook(() =>
      useTableHeaderHeight({ containerRef, isEnabled: false }),
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toBe(0);
  });
});
