// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';

import { createMockStore } from '#ui/utils/tests/createMockStore.util';

import { INITIAL_GLOBAL_SETTINGS } from '../GlobalSettingsContext.constants';

const { persistGlobalSettings, useContextValue } = vi.hoisted(() => ({
  persistGlobalSettings: vi.fn(),
  useContextValue: vi.fn(),
}));

vi.mock('../useGlobalSettingsContextValue.hook', () => ({
  useGlobalSettingsContextValue: useContextValue,
}));

vi.mock('./usePersistGlobalSettingsAction.hook', () => ({
  usePersistGlobalSettingsAction: () => persistGlobalSettings,
}));

import { useSetGlobalNavigationGroupFold } from './useSetGlobalNavigationGroupFold.hook';

const foldAdmin = (settings: GlobalSettingsState | undefined) => {
  const settingsStore = createMockStore(settings);
  useContextValue.mockReturnValue({ settingsStore });
  const { result } = renderHook(() => useSetGlobalNavigationGroupFold());

  act(() => {
    result.current({ fold: 'collapsed', groupId: 'admin' });
  });

  return settingsStore.get()?.navigation;
};

describe('useSetGlobalNavigationGroupFold', () => {
  it('keeps the other folds and preferences', () => {
    expect(
      foldAdmin({
        ...INITIAL_GLOBAL_SETTINGS,
        navigation: {
          groups: { admin: 'expanded', content: 'expanded' },
          size: 'small',
        },
      }),
    ).toEqual({
      groups: { admin: 'collapsed', content: 'expanded' },
      size: 'small',
    });
  });

  it('starts from the initial settings when the store has none', () => {
    expect(foldAdmin(undefined)).toEqual({ groups: { admin: 'collapsed' } });
  });
});
