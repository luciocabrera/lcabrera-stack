// @vitest-environment jsdom

import { cleanup, fireEvent, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useDismissMenu } from './useDismissMenu.hook';

const renderDismissMenu = () => {
  const bar = document.createElement('div');
  const onDismiss = vi.fn<() => void>();
  const ref = { current: bar };
  const { rerender } = renderHook(
    ({ isOpen }) => {
      useDismissMenu({ isOpen, onDismiss, ref });
    },
    { initialProps: { isOpen: true } },
  );

  return { onDismiss, rerender };
};

afterEach(cleanup);

describe('useDismissMenu', () => {
  it('dismisses an open menu on Escape and on focus outside it', () => {
    const { onDismiss } = renderDismissMenu();

    fireEvent.keyDown(document.body, { key: 'Escape' });
    fireEvent.focusIn(document.body);

    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('stops listening for Escape once the menu has closed', () => {
    const { onDismiss, rerender } = renderDismissMenu();
    rerender({ isOpen: false });

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('stops listening for focus once the menu has closed', () => {
    const { onDismiss, rerender } = renderDismissMenu();
    rerender({ isOpen: false });

    fireEvent.focusIn(document.body);

    expect(onDismiss).not.toHaveBeenCalled();
  });
});
