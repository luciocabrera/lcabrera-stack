// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';

import { INITIAL_GLOBAL_SETTINGS } from '../GlobalSettingsContext.constants';
import { GlobalSettingsProvider } from '../GlobalSettingsContext.provider';
import { useGetGlobalTableDisplayPreferences } from '../selectors';

vi.mock('./usePersistGlobalSettingsAction.hook', () => ({
  usePersistGlobalSettingsAction: () => vi.fn<() => void>(),
}));

import { useSetGlobalTableSortSigns } from './useSetGlobalTableSortSigns.hook';

type ShowVisitsArgs = {
  readonly isShown: boolean;
  readonly settings: GlobalSettingsState;
};

const SAVED: GlobalSettingsState = {
  ...INITIAL_GLOBAL_SETTINGS,
  tableDisplay: {
    density: 'dense',
    sortSigns: { invoices: 'hidden', visits: 'hidden' },
  },
};

const showVisits = ({ isShown, settings }: ShowVisitsArgs) => {
  const { result } = renderHook(
    () => ({
      display: useGetGlobalTableDisplayPreferences(),
      setSortSigns: useSetGlobalTableSortSigns(),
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
    result.current.setSortSigns({ isShown, key: 'visits' });
  });

  return result.current.display;
};

describe('useSetGlobalTableSortSigns', () => {
  it('keeps the other tables and preferences', () => {
    expect(showVisits({ isShown: false, settings: SAVED })).toStrictEqual({
      density: 'dense',
      sortSigns: { invoices: 'hidden', visits: 'hidden' },
    });
  });

  it('drops the entry of a table that shows its signs', () => {
    expect(showVisits({ isShown: true, settings: SAVED })).toStrictEqual({
      density: 'dense',
      sortSigns: { invoices: 'hidden' },
    });
  });

  it('adds the first choice of a reader', () => {
    expect(
      showVisits({ isShown: false, settings: INITIAL_GLOBAL_SETTINGS }),
    ).toStrictEqual({ sortSigns: { visits: 'hidden' } });
  });
});
