// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

const notifyMock = vi.hoisted(() => vi.fn());

vi.mock('#ui/contexts/NotificationContext/actions', () => ({
  useNotifyAction: () => notifyMock,
}));

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import { useNotifyOnError } from './useNotifyOnError.hook';

describe('useNotifyOnError', () => {
  it('calls notify on mount with the correct error args', () => {
    renderHook(() => useNotifyOnError(new Error('boom')));

    expect(notifyMock).toHaveBeenCalledOnce();
    expect(notifyMock).toHaveBeenCalledWith({
      durationMs: 10_000,
      message: 'Something went wrong.',
      title: 'Error occurred',
      variant: 'error',
    });
  });

  it('calls notify again when error identity changes', () => {
    const firstError = new Error('first');
    const secondError = new Error('second');

    const { rerender } = renderHook(
      ({ error }: { readonly error: unknown }) => useNotifyOnError(error),
      { initialProps: { error: firstError } },
    );

    expect(notifyMock).toHaveBeenCalledTimes(1);

    rerender({ error: secondError });

    expect(notifyMock).toHaveBeenCalledTimes(2);
  });

  it('does not call notify again when re-rendered with same error reference', () => {
    const error = new Error('stable');

    const { rerender } = renderHook(
      ({ err }: { readonly err: unknown }) => useNotifyOnError(err),
      { initialProps: { err: error } },
    );

    expect(notifyMock).toHaveBeenCalledTimes(1);

    rerender({ err: error });

    expect(notifyMock).toHaveBeenCalledTimes(1);
  });

  it('does not notify while there is no error', () => {
    renderHook(() => useNotifyOnError(undefined));

    expect(notifyMock).not.toHaveBeenCalled();
  });

  it('notifies once an error arrives after none', () => {
    const { rerender } = renderHook<void, { readonly error: unknown }>(
      ({ error }) => useNotifyOnError(error),
      { initialProps: { error: undefined } },
    );

    rerender({ error: new Error('late') });

    expect(notifyMock).toHaveBeenCalledOnce();
  });

  it('writes the active translations and does not repeat itself when they change', () => {
    const error = new Error('stable');
    const language = { current: { notification: 'Algo salió mal.' } };
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <TranslationsProvider translations={{ errors: language.current }}>
        {children}
      </TranslationsProvider>
    );

    const { rerender } = renderHook(() => useNotifyOnError(error), { wrapper });

    language.current = { notification: 'Er ging iets mis.' };
    rerender();

    expect(notifyMock).toHaveBeenCalledOnce();
    expect(notifyMock).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Algo salió mal.' }),
    );
  });
});
