// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { focusButtonNamed, isPinned, resetDraft } = vi.hoisted(() => ({
  focusButtonNamed: vi.fn(),
  isPinned: vi.fn(() => false),
  resetDraft: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableIsColumnSettingsPinned: isPinned,
}));

vi.mock('#ui/components/Table/contexts/TableWrapper', () => ({
  useTableWrapperRef: () => ({ current: null }),
}));

vi.mock('#ui/components/Table/utils/focusButtonNamed.service', () => ({
  focusButtonNamed,
}));

vi.mock('../ColumnDrawerContext/actions', () => ({
  useResetAllColumnDrawerSettings: () => resetDraft,
}));

import { useCloseColumnSettings } from './useCloseColumnSettings.hook';

const close = (args: { readonly isBusy: boolean }) => {
  renderHook(() =>
    useCloseColumnSettings({ columnLabel: 'Status', ...args }),
  ).result.current();
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCloseColumnSettings', () => {
  it('drops the draft and closes an ordinary panel, whose focus the browser moves', () => {
    isPinned.mockReturnValue(false);
    close({ isBusy: false });

    expect(resetDraft).toHaveBeenCalledExactlyOnceWith(true);
    expect(focusButtonNamed).not.toHaveBeenCalled();
  });

  it('closes a pinned panel and asks for the focus on the column, then on the settings', () => {
    isPinned.mockReturnValue(true);
    close({ isBusy: false });

    expect(resetDraft).toHaveBeenCalledExactlyOnceWith(true);
    expect(focusButtonNamed).toHaveBeenCalledExactlyOnceWith({
      container: null,
      names: ['Status column actions', 'Table settings'],
    });
  });

  it('does nothing while the table is busy', () => {
    isPinned.mockReturnValue(true);
    close({ isBusy: true });

    expect(resetDraft).not.toHaveBeenCalled();
    expect(focusButtonNamed).not.toHaveBeenCalled();
  });
});
