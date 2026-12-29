// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useTableActionsPopoverPosition } from './useTableActionsPopoverPosition.hook';

const { state } = vi.hoisted(() => ({
  state: { isOpen: true, notify: () => {} },
}));

vi.mock('./utils/getIsPopoverOpen.util', () => ({
  getIsPopoverOpen: () => state.isOpen,
}));

class FakeResizeObserver {
  public disconnect = vi.fn();
  public observe = vi.fn();
  public constructor(callback: () => void) {
    state.notify = callback;
  }
}

const Harness = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { menuPosition, menuRef } = useTableActionsPopoverPosition({
    containerRef,
    isEnabled: true,
    triggerId: 'trigger',
  });

  return (
    <div data-testid='box' ref={containerRef}>
      <button id='trigger' type='button'>
        Open
      </button>
      <div ref={menuRef} />
      <output>{menuPosition?.top}</output>
    </div>
  );
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useTableActionsPopoverPosition', () => {
  it('places an open menu again when a size changes, by the room in the window', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.stubGlobal('innerHeight', 800);
    render(<Harness />);
    screen.getByTestId('box').getBoundingClientRect = () =>
      new DOMRect(0, 0, 500, 100);
    screen.getByRole('button').getBoundingClientRect = () =>
      new DOMRect(400, 300, 40, 40);

    act(() => {
      state.notify();
    });

    expect(
      Number(screen.getByRole('status').textContent),
    ).toBeGreaterThanOrEqual(340);
  });
});
