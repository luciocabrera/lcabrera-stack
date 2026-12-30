// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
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
  const { handlePopoverToggle, isMenuOpen, menuPosition, menuRef } =
    useTableActionsPopoverPosition({
      containerRef,
      isEnabled: true,
      triggerId: 'trigger',
    });

  return (
    <div data-testid='box' ref={containerRef}>
      <button id='trigger' type='button'>
        Open
      </button>
      <section ref={menuRef}>
        <button onClick={handlePopoverToggle} type='button'>
          Inside
        </button>
      </section>
      <button type='button'>Outside</button>
      <output>{menuPosition?.top}</output>
      <p>{isMenuOpen ? 'Is open' : 'Is closed'}</p>
    </div>
  );
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useTableActionsPopoverPosition', () => {
  it('places an open menu again when a size changes, by the room in the window', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.stubGlobal('innerHeight', 800);
    render(<Harness />);
    screen.getByTestId('box').getBoundingClientRect = () =>
      new DOMRect(0, 0, 500, 100);
    screen.getByText('Open').getBoundingClientRect = () =>
      new DOMRect(400, 300, 40, 40);

    act(() => {
      state.notify();
    });

    expect(
      Number(screen.getByRole('status').textContent),
    ).toBeGreaterThanOrEqual(340);
  });

  it('follows its button while the page scrolls, and only while it is open', () => {
    render(<Harness />);
    const remove = vi.spyOn(document, 'removeEventListener');
    const readTop = () => Number(screen.getByRole('status').textContent);
    const button = screen.getByText('Open');

    vi.stubGlobal('innerHeight', 800);
    button.getBoundingClientRect = () => new DOMRect(400, 300, 40, 40);
    fireEvent.scroll(document);
    expect(readTop()).toBe(0);

    fireEvent.click(screen.getByText('Inside'));
    fireEvent.scroll(document);
    const before = readTop();
    button.getBoundingClientRect = () => new DOMRect(400, 240, 40, 40);
    fireEvent.scroll(screen.getByTestId('box'));
    expect(readTop()).toBe(before - 60);

    cleanup();
    expect(remove).toHaveBeenCalledWith('focusin', expect.any(Function));
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), {
      capture: true,
    });
  });

  it('closes when the focus goes to anything but its button and itself', () => {
    render(<Harness />);

    fireEvent.click(screen.getByText('Inside'));
    fireEvent.focusIn(screen.getByText('Inside'));
    fireEvent.focusIn(screen.getByText('Open'));
    expect(screen.queryByText('Is open')).not.toBeNull();

    fireEvent.focusIn(screen.getByText('Outside'));
    expect(screen.queryByText('Is closed')).not.toBeNull();
  });
});
