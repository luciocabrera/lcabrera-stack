// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { TableViewMode } from '#ui/components/Table/Table.types';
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

import { useSetGlobalTableView } from './useSetGlobalTableView.hook';

type PickViewArgs = {
  readonly settings: GlobalSettingsState | undefined;
  readonly view: TableViewMode | undefined;
};

const SAVED: GlobalSettingsState = {
  ...INITIAL_GLOBAL_SETTINGS,
  tableDisplay: {
    density: 'dense',
    views: { invoices: 'cards', visits: 'table' },
  },
};

const pickVisits = ({ settings, view }: PickViewArgs) => {
  const settingsStore = createMockStore(settings);
  useContextValue.mockReturnValue({ settingsStore });
  const { result } = renderHook(() => useSetGlobalTableView());

  act(() => {
    result.current({ key: 'visits', view });
  });

  return settingsStore.get()?.tableDisplay;
};

describe('useSetGlobalTableView', () => {
  it('keeps the other views and preferences', () => {
    expect(pickVisits({ settings: SAVED, view: 'cards' })).toStrictEqual({
      density: 'dense',
      views: { invoices: 'cards', visits: 'cards' },
    });
  });

  it('drops the entry of a table without a choice', () => {
    expect(pickVisits({ settings: SAVED, view: undefined })).toStrictEqual({
      density: 'dense',
      views: { invoices: 'cards' },
    });
  });

  it('starts from the initial settings when the store has none', () => {
    expect(pickVisits({ settings: undefined, view: 'table' })).toStrictEqual({
      views: { visits: 'table' },
    });
  });
});
