// @vitest-environment jsdom

import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useModalEscape } from './useModalEscape.hook';

const renderModal = (html: string) => {
  document.body.innerHTML = `<dialog id="modal" open><input id="target">${html}</dialog>`;
  const onClose = vi.fn();
  const dialogRef = {
    current: document.querySelector<HTMLDialogElement>('#modal'),
  };
  const rendered = renderHook(
    ({ isOpen }) => {
      useModalEscape({ dialogRef, isOpen, onClose });
    },
    { initialProps: { isOpen: true } },
  );

  return { dialog: dialogRef.current, onClose, ...rendered };
};

const press = ({
  selector = '#target',
  ...init
}: KeyboardEventInit & { readonly selector?: string } = {}) => {
  const target = document.querySelector(selector) ?? document.body;

  return !fireEvent.keyDown(target, { key: 'Escape', ...init });
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('useModalEscape', () => {
  it('hands Escape to onClose and keeps it from the browser', () => {
    const { onClose } = renderModal('');

    expect(press()).toBe(true);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it.each([
    { init: { key: 'Enter' }, name: 'another key' },
    { init: { isComposing: true }, name: 'an Escape that ends a composition' },
    { init: { selector: '#inner' }, name: 'an Escape in a dialog inside it' },
    { init: { selector: 'body' }, name: 'an Escape outside it' },
  ])('leaves $name alone', ({ init }) => {
    const { onClose } = renderModal(
      '<dialog open><button id="inner"></button></dialog>',
    );

    expect(press(init)).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('leaves an Escape alone that something inside has handled', () => {
    const { onClose } = renderModal('');
    const handler = vi.fn((event: Event) => {
      event.preventDefault();
    });
    document.addEventListener('keydown', handler, { once: true });
    press();

    expect(handler).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('leaves the Escape of an open popover to that popover', () => {
    const { dialog, onClose } = renderModal('<div popover="auto"></div>');
    const query = vi
      .spyOn(HTMLDialogElement.prototype, 'querySelector')
      .mockImplementation(() => document.createElement('div'));

    expect(press()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    expect(query.mock.contexts).toEqual([dialog]);
    expect(query).toHaveBeenCalledWith(
      '[popover]:not([popover="manual"]):popover-open',
    );

    query.mockRestore();
  });

  it('listens only while the modal is open and mounted', () => {
    const { onClose, rerender, unmount } = renderModal('');
    rerender({ isOpen: false });

    expect(press()).toBe(false);

    rerender({ isOpen: true });
    unmount();

    expect(press()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });
});
