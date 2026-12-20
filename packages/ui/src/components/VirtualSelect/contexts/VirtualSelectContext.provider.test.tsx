// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { VirtualListDataState } from '#ui/components/VirtualList';

import { useGetHasCheckboxes } from '#ui/components/VirtualList/contexts/list/selectors';

import type { VirtualSelectMetaStateProps } from './VirtualSelectContext.types';

import {
  useGetIsListVisible,
  useGetIsOpen,
  useGetMode,
  useGetPlaceholder,
} from './meta/selectors';
import { VirtualSelectProvider } from './VirtualSelectContext.provider';

const ANCHOR_REF = { current: document.createElement('div') };
const TRIGGER_REF = { current: document.createElement('button') };

type WrapperArgs = {
  readonly metaState: VirtualSelectMetaStateProps;
};

type WrapperProps = {
  readonly children: ReactNode;
};

const DATA_STATE: VirtualListDataState = {
  data: ['apple', 'banana'],
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
};

const createWrapper =
  ({ metaState }: WrapperArgs) =>
  ({ children }: WrapperProps) => (
    <VirtualSelectProvider
      anchorRef={ANCHOR_REF}
      dataState={DATA_STATE}
      filter={{ type: 'select', values: [] }}
      listState={{ hasCheckboxes: true, onChange: vi.fn() }}
      metaState={metaState}
      triggerRef={TRIGGER_REF}
    >
      {children}
    </VirtualSelectProvider>
  );

describe('VirtualSelectProvider', () => {
  it('seeds the meta store from the props with isListVisible pre-computed', () => {
    const wrapper = createWrapper({
      metaState: {
        hasOwnLabel: false,
        isAlwaysOpen: true,
        isBusy: false,
        isDisabled: false,
        isOpen: false,
        isOpenedByTouch: false,
        mode: 'multi',
        onCloseDropdown: vi.fn(),
        onToggleDropdown: vi.fn(),
        placeholder: 'Pick...',
        placement: 'auto',
      },
    });

    const { result } = renderHook(
      () => ({
        isListVisible: useGetIsListVisible(),
        isOpen: useGetIsOpen(),
        mode: useGetMode(),
        placeholder: useGetPlaceholder(),
      }),
      { wrapper },
    );

    expect(result.current).toEqual({
      isListVisible: true,
      isOpen: false,
      mode: 'multi',
      placeholder: 'Pick...',
    });
  });

  it('exposes the composed list context alongside the select metadata', () => {
    const wrapper = createWrapper({
      metaState: {
        hasOwnLabel: false,
        isAlwaysOpen: false,
        isBusy: false,
        isDisabled: false,
        isOpen: false,
        isOpenedByTouch: false,
        mode: 'single',
        onCloseDropdown: vi.fn(),
        onToggleDropdown: vi.fn(),
        placeholder: 'Pick...',
        placement: 'auto',
      },
    });

    const { result } = renderHook(
      () => ({
        hasCheckboxes: useGetHasCheckboxes(),
        mode: useGetMode(),
      }),
      { wrapper },
    );

    expect(result.current).toEqual({ hasCheckboxes: true, mode: 'single' });
  });

  it('syncs the meta store when the mirrored props change', async () => {
    let isCurrentlyOpen = false;
    const wrapper = ({ children }: WrapperProps) => (
      <VirtualSelectProvider
        anchorRef={ANCHOR_REF}
        dataState={DATA_STATE}
        filter={{ type: 'select', values: [] }}
        listState={{ hasCheckboxes: true, onChange: vi.fn() }}
        metaState={{
          hasOwnLabel: false,
          isAlwaysOpen: false,
          isBusy: false,
          isDisabled: false,
          isOpen: isCurrentlyOpen,
          isOpenedByTouch: false,
          mode: 'single',
          onCloseDropdown: vi.fn(),
          onToggleDropdown: vi.fn(),
          placeholder: 'Pick...',
          placement: 'auto',
        }}
        triggerRef={TRIGGER_REF}
      >
        {children}
      </VirtualSelectProvider>
    );

    const { rerender, result } = renderHook(
      () => ({
        isListVisible: useGetIsListVisible(),
        isOpen: useGetIsOpen(),
      }),
      { wrapper },
    );

    expect(result.current).toEqual({ isListVisible: false, isOpen: false });

    isCurrentlyOpen = true;
    rerender();

    await waitFor(() => {
      expect(result.current).toEqual({ isListVisible: true, isOpen: true });
    });
  });
});
