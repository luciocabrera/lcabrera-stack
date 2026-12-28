// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { TableViewMode } from '#ui/components/Table/Table.types';
import type { GlobalSettingsState } from '#ui/types/globalSettings.types';

import { INITIAL_GLOBAL_SETTINGS } from '../GlobalSettingsContext.constants';
import { GlobalSettingsProvider } from '../GlobalSettingsContext.provider';
import { useGetGlobalTableDisplayPreferences } from '../selectors';

vi.mock('./usePersistGlobalSettingsAction.hook', () => ({
  usePersistGlobalSettingsAction: () => vi.fn<() => void>(),
}));

import { useSetGlobalTableView } from './useSetGlobalTableView.hook';

type PickViewArgs = {
  readonly settings: GlobalSettingsState;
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
  const { result } = renderHook(
    () => ({
      display: useGetGlobalTableDisplayPreferences(),
      setView: useSetGlobalTableView(),
    }),
    {
      wrapper: ({ children }) => (
        <GlobalSettingsProvider initialSettings={settings}>
          {children}
        </GlobalSettingsProvider>
      ),
    },
  );

  act(() => {
    result.current.setView({ key: 'visits', view });
  });

  return result.current.display;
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

  it('adds the first choice of a reader', () => {
    expect(
      pickVisits({ settings: INITIAL_GLOBAL_SETTINGS, view: 'table' }),
    ).toStrictEqual({
      views: { visits: 'table' },
    });
  });
});
