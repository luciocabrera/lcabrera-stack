// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { resetDraft } = vi.hoisted(() => ({ resetDraft: vi.fn() }));

vi.mock('../ColumnDrawerContext/actions', () => ({
  useResetAllColumnDrawerSettings: () => resetDraft,
}));

import { useCloseColumnSettings } from './useCloseColumnSettings.hook';

const close = (args: { readonly isBusy: boolean }) => {
  renderHook(() => useCloseColumnSettings(args)).result.current();
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCloseColumnSettings', () => {
  it('drops the draft and closes the panel', () => {
    close({ isBusy: false });

    expect(resetDraft).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('does nothing while the table is busy', () => {
    close({ isBusy: true });

    expect(resetDraft).not.toHaveBeenCalled();
  });
});
