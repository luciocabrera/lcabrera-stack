// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { focusButtonNamed, isPinned, resetDraft, setIsOpen } = vi.hoisted(
  () => ({
    focusButtonNamed: vi.fn(),
    isPinned: vi.fn(() => false),
    resetDraft: vi.fn(),
    setIsOpen: vi.fn(),
  }),
);

vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useSetTableIsTableSettingsOpen: () => setIsOpen,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableIsTableSettingsPinned: isPinned,
}));

vi.mock('#ui/components/Table/contexts/TableWrapper', () => ({
  useTableWrapperRef: () => ({ current: null }),
}));

vi.mock('#ui/components/Table/utils/focusButtonNamed.service', () => ({
  focusButtonNamed,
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
  it.each([true, false])(
    'drops the draft and closes the panel, pinned %s',
    (pinned) => {
      isPinned.mockReturnValue(pinned);
      close({ isBusy: false });

      expect(resetDraft).toHaveBeenCalledTimes(1);
      expect(setIsOpen).toHaveBeenCalledExactlyOnceWith(false);
      expect(focusButtonNamed).toHaveBeenCalledTimes(pinned ? 1 : 0);
    },
  );

  it('does nothing while the table is busy', () => {
    isPinned.mockReturnValue(true);
    close({ isBusy: true });

    expect(resetDraft).not.toHaveBeenCalled();
    expect(setIsOpen).not.toHaveBeenCalled();
    expect(focusButtonNamed).not.toHaveBeenCalled();
  });
});
