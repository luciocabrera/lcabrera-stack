// @vitest-environment jsdom

import type { RefObject } from 'react';

import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useClickOutside } from './useClickOutside.hook';

describe('useClickOutside', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('does not call the callback for clicks inside the guarded element', () => {
    const guardedElement = document.createElement('div');
    const onClickOutside = vi.fn();
    const ref = {
      current: guardedElement,
    } as RefObject<HTMLElement | null>;

    document.body.append(guardedElement);

    renderHook(() => {
      useClickOutside({ onClickOutside, ref });
    });

    fireEvent.mouseDown(guardedElement);

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it('calls the callback for clicks outside the guarded element', () => {
    const guardedElement = document.createElement('div');
    const outsideElement = document.createElement('button');
    const onClickOutside = vi.fn();
    const ref = {
      current: guardedElement,
    } as RefObject<HTMLElement | null>;

    document.body.append(guardedElement, outsideElement);

    renderHook(() => {
      useClickOutside({ onClickOutside, ref });
    });

    fireEvent.mouseDown(outsideElement);

    expect(onClickOutside).toHaveBeenCalledTimes(1);
  });

  it.each([
    { calls: 1, isDisabled: true, name: 'calls the callback once' },
    { calls: 0, isDisabled: false, name: 'waits for the mousedown' },
  ])(
    '$name for a pointer press on an outside button with disabled=$isDisabled',
    ({ calls, isDisabled }) => {
      const guardedElement = document.createElement('div');
      const outsideButton = document.createElement('button');
      const icon = document.createElement('span');
      const onClickOutside = vi.fn();
      const ref = { current: guardedElement };

      outsideButton.disabled = isDisabled;
      outsideButton.append(icon);
      document.body.append(guardedElement, outsideButton);

      renderHook(() => {
        useClickOutside({ onClickOutside, ref });
      });

      fireEvent.pointerDown(icon);

      expect(onClickOutside).toHaveBeenCalledTimes(calls);
    },
  );

  it('ignores a pointer press on a disabled button inside the guarded element', () => {
    const guardedElement = document.createElement('div');
    const insideButton = document.createElement('button');
    const onClickOutside = vi.fn();
    const ref = { current: guardedElement };

    insideButton.disabled = true;
    guardedElement.append(insideButton);
    document.body.append(guardedElement);

    renderHook(() => {
      useClickOutside({ onClickOutside, ref });
    });

    fireEvent.pointerDown(insideButton);

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it('removes its listeners on unmount', () => {
    const guardedElement = document.createElement('div');
    const onClickOutside = vi.fn();
    const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener');
    const ref = {
      current: guardedElement,
    } as RefObject<HTMLElement | null>;

    document.body.append(guardedElement);

    const { unmount } = renderHook(() => {
      useClickOutside({ onClickOutside, ref });
    });

    unmount();

    expect(removeEventListenerSpy.mock.calls).toEqual([
      ['mousedown', expect.any(Function)],
      ['pointerdown', expect.any(Function)],
    ]);
  });
});
