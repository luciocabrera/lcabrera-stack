// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { resetDraft, setIsOpen } = vi.hoisted(() => ({
  resetDraft: vi.fn(),
  setIsOpen: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useSetTableIsTableSettingsOpen: () => setIsOpen,
}));

vi.mock('../TableDrawerContext/actions', () => ({
  useResetTableSettings: () => resetDraft,
}));

import { useCloseTableSettings } from './useCloseTableSettings.hook';

const close = (args: { readonly isBusy: boolean }) => {
  renderHook(() => useCloseTableSettings(args)).result.current();
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCloseTableSettings', () => {
  it('drops the draft and closes the panel', () => {
    close({ isBusy: false });

    expect(resetDraft).toHaveBeenCalledTimes(1);
    expect(setIsOpen).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('does nothing while the table is busy', () => {
    close({ isBusy: true });

    expect(resetDraft).not.toHaveBeenCalled();
    expect(setIsOpen).not.toHaveBeenCalled();
  });
});
