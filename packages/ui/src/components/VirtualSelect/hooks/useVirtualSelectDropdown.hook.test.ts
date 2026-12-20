// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { useVirtualSelect } from './useVirtualSelect.hook';
import { useVirtualSelectDropdown } from './useVirtualSelectDropdown.hook';

describe('useVirtualSelectDropdown', () => {
  it('starts closed and remembers what opened it', () => {
    const onOpenChange = vi.fn();
    const { result } = renderHook(() =>
      useVirtualSelectDropdown({
        isAlwaysOpen: false,
        isInert: false,
        onOpenChange,
      }),
    );

    expect(result.current).toMatchObject({
      isListVisible: false,
      isOpen: false,
      isOpenedByTouch: false,
    });

    act(() => {
      result.current.toggleDropdown({ isTouch: true });
    });
    expect(result.current).toMatchObject({
      isListVisible: true,
      isOpen: true,
      isOpenedByTouch: true,
    });

    act(() => {
      result.current.closeDropdown();
    });
    act(() => {
      result.current.toggleDropdown();
    });
    expect(result.current).toMatchObject({
      isOpen: true,
      isOpenedByTouch: false,
    });
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]]);
  });
});

describe('useVirtualSelect', () => {
  it.each([
    { isBusy: true, isDisabled: false, isOpen: false },
    { isBusy: false, isDisabled: true, isOpen: false },
    { isBusy: false, isDisabled: false, isOpen: true },
  ])('opens only while usable: %o', ({ isBusy, isDisabled, isOpen }) => {
    const { result } = renderHook(() =>
      useVirtualSelect({
        dataState: undefined,
        isAlwaysOpen: false,
        isBusy,
        isDisabled,
        listboxId: undefined,
        mode: 'single',
        onChange: vi.fn(),
        onOpenChange: undefined,
        options: ['Alpha'],
        selected: [],
      }),
    );

    act(() => {
      result.current.toggleDropdown();
    });

    expect(result.current.isOpen).toBe(isOpen);
  });
});
