// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { allowLeaveMock, getCancelToMock, getShouldAskMock, goBackMock } =
  vi.hoisted(() => ({
    allowLeaveMock: vi.fn(),
    getCancelToMock: vi.fn<() => string | undefined>(),
    getShouldAskMock: vi.fn<() => boolean>(),
    goBackMock: vi.fn(),
  }));

vi.mock('#ui/components/Form/contexts/FormContext/selectors', () => ({
  useGetFormCancelTo: getCancelToMock,
  useGetShouldFormAskBeforeLeaving: getShouldAskMock,
}));

vi.mock('#ui/components/Form/contexts/FormContext/actions', () => ({
  useAllowFormLeave: () => allowLeaveMock,
}));

vi.mock('#ui/hooks', () => ({
  useBackNavigate: () => goBackMock,
}));

import { useFormDiscardConfirm } from './useFormDiscardConfirm.hook';

describe('useFormDiscardConfirm', () => {
  beforeEach(() => {
    goBackMock.mockReset();
    getCancelToMock.mockReturnValue('/orders');
    getShouldAskMock.mockReturnValue(true);
  });

  it('opens the confirm dialog when cancelling a dirty form (no navigation)', () => {
    const { result } = renderHook(() => useFormDiscardConfirm());

    act(() => {
      result.current.handleCancelClick(true);
    });

    expect(result.current.isConfirmDiscardOpen).toBe(true);
    expect(goBackMock).not.toHaveBeenCalled();
  });

  it('navigates back when cancelling a clean form', () => {
    const { result } = renderHook(() => useFormDiscardConfirm());

    act(() => {
      result.current.handleCancelClick(false);
    });

    expect(result.current.isConfirmDiscardOpen).toBe(false);
    expect(goBackMock).toHaveBeenCalledExactlyOnceWith('/orders');
  });

  it('navigates back from a dirty form that is told not to ask', () => {
    getShouldAskMock.mockReturnValue(false);
    const { result } = renderHook(() => useFormDiscardConfirm());

    act(() => {
      result.current.handleCancelClick(true);
    });

    expect(result.current.isConfirmDiscardOpen).toBe(false);
    expect(goBackMock).toHaveBeenCalledExactlyOnceWith('/orders');
    expect(allowLeaveMock).not.toHaveBeenCalled();
  });

  it('closes the dialog and navigates back on accept', () => {
    const { result } = renderHook(() => useFormDiscardConfirm());

    act(() => {
      result.current.handleCancelClick(true);
    });
    act(() => {
      result.current.handleAcceptConfirm();
    });

    expect(result.current.isConfirmDiscardOpen).toBe(false);
    expect(goBackMock).toHaveBeenCalledExactlyOnceWith('/orders');
  });

  it('closes the dialog without navigating on dismiss', () => {
    const { result } = renderHook(() => useFormDiscardConfirm());

    act(() => {
      result.current.handleCancelClick(true);
    });
    act(() => {
      result.current.handleCancelConfirm();
    });

    expect(result.current.isConfirmDiscardOpen).toBe(false);
    expect(goBackMock).not.toHaveBeenCalled();
  });

  it('stays on the page when the form has nowhere to cancel to', () => {
    getCancelToMock.mockReturnValue(undefined);
    const { result } = renderHook(() => useFormDiscardConfirm());

    act(() => {
      result.current.handleCancelClick(false);
    });
    act(() => {
      result.current.handleAcceptConfirm();
    });

    expect(goBackMock).not.toHaveBeenCalled();
  });
});
