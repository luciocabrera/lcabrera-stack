// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { useCloseDialogOnUnmount } from './useCloseDialogOnUnmount.hook';

type DialogProps = {
  readonly isOpen: boolean;
};

const onClose = vi.fn();
const wasConnected = vi.fn();
const close = vi.fn();

const Dialog = ({ isOpen }: DialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useCloseDialogOnUnmount({ dialogRef });

  return <dialog onClose={onClose} open={isOpen} ref={dialogRef} />;
};

const NoDialog = () => {
  useCloseDialogOnUnmount({ dialogRef: useRef<HTMLDialogElement>(null) });

  return <p>No dialog</p>;
};

const getDialog = () =>
  screen.getByRole<HTMLDialogElement>('dialog', { hidden: true });

beforeEach(() => {
  close.mockImplementation(function closeDialog(this: HTMLDialogElement) {
    wasConnected(this.isConnected);
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: close,
  });
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

describe('useCloseDialogOnUnmount', () => {
  it('closes an open dialog while it is still in the page', () => {
    const { unmount } = render(<Dialog isOpen />);

    unmount();

    expect(wasConnected.mock.calls).toEqual([[true]]);
  });

  it('keeps the close event it causes from every listener, and only that one', () => {
    const { unmount } = render(<Dialog isOpen />);
    const dialog = getDialog();
    const onNativeClose = vi.fn();
    dialog.addEventListener('close', onNativeClose);

    unmount();
    expect(onNativeClose).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    dialog.dispatchEvent(new Event('close'));
    expect(onNativeClose).toHaveBeenCalledTimes(1);
  });

  it('leaves the dialog alone while it renders again', () => {
    const { rerender } = render(<Dialog isOpen />);

    rerender(<Dialog isOpen />);

    expect(close).not.toHaveBeenCalled();
  });

  it('does nothing for a dialog that is closed, or that never rendered', () => {
    render(<Dialog isOpen={false} />).unmount();
    render(<NoDialog />).unmount();

    expect(close).not.toHaveBeenCalled();
  });
});
