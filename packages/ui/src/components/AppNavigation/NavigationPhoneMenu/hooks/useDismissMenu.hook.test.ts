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

  return { bar, onDismiss, rerender };
};

afterEach(cleanup);

describe('useDismissMenu', () => {
  it('dismisses an open menu on Escape and on focus outside it', () => {
    const { onDismiss } = renderDismissMenu();

    fireEvent.keyDown(document.body, { key: 'Escape' });
    fireEvent.focusIn(document.body);

    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('leaves an Escape pressed in a dialog over the menu to that dialog', () => {
    const { bar, onDismiss } = renderDismissMenu();
    const toggle = document.createElement('button');
    const dialog = document.createElement('dialog');
    const control = document.createElement('button');
    dialog.setAttribute('open', '');
    dialog.append(control);
    bar.append(toggle, dialog);
    document.body.append(bar);
    control.focus();

    fireEvent.keyDown(control, { key: 'Escape' });

    expect(onDismiss).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(control);

    dialog.removeAttribute('open');
    fireEvent.keyDown(control, { key: 'Escape' });

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(toggle);
    bar.remove();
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
