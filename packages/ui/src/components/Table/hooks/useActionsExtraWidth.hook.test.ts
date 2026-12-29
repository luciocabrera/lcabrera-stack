// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useActionsExtraWidth } from './useActionsExtraWidth.hook';

const { offsets } = vi.hoisted(() => ({
  offsets: { current: {} as Record<string, unknown> },
}));

vi.mock('../contexts/TableConfig/columns/selectors', () => ({
  useGetPinnedColumnOffsets: () => offsets.current,
}));

const containerWith = (width: number) => {
  const container = document.createElement('div');

  container.innerHTML =
    '<table><thead><tr><th></th></tr><tr><th></th><th style="min-width: 32px"></th></tr></thead></table>';
  document.body.append(container);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
    function readWidth(this: HTMLElement) {
      return this.style.minWidth === '' ? 999 : width;
    },
  );

  return { current: container };
};

const settle = () =>
  act(async () => {
    await Promise.resolve();
  });

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('useActionsExtraWidth', () => {
  it('is what the last header cell grew over its declared width', async () => {
    offsets.current = { actions: { offset: 0 } };
    const containerRef = containerWith(150);
    const { result } = renderHook(() => useActionsExtraWidth({ containerRef }));

    await waitFor(() => {
      expect(result.current).toBe(118);
    });
  });

  it('is nothing for a hidden header', async () => {
    offsets.current = { actions: { offset: 0 } };
    const containerRef = containerWith(0);
    const { result } = renderHook(() => useActionsExtraWidth({ containerRef }));
    await settle();

    expect(result.current).toBe(0);
  });

  it('is nothing without an actions column', async () => {
    offsets.current = {};
    const containerRef = containerWith(150);
    const { result } = renderHook(() => useActionsExtraWidth({ containerRef }));
    await settle();

    expect(result.current).toBe(0);
  });
});
