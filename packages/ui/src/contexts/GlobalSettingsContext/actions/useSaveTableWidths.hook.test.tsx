// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { parseTableWidths } from '#ui/utils/tableWidths/parseTableWidths.util';
import { readTableWidths } from '#ui/utils/tableWidths/readTableWidths.util';

import { GlobalSettingsProvider } from '../GlobalSettingsContext.provider';

const { persistCookie, usePersistCookieAction } = vi.hoisted(() => {
  const persist = vi.fn();

  return {
    persistCookie: persist,
    usePersistCookieAction: vi.fn(() => persist),
  };
});

vi.mock('#ui/hooks/usePersistCookieAction.hook', () => ({
  usePersistCookieAction,
}));

import { useSaveTableWidths } from './useSaveTableWidths.hook';

const saveTwoTables = (isPersisted: boolean) => {
  const { result } = renderHook(() => useSaveTableWidths(), {
    wrapper: ({ children }) => (
      <GlobalSettingsProvider appId='shop' isPersisted={isPersisted}>
        {children}
      </GlobalSettingsProvider>
    ),
  });

  act(() => {
    result.current({ tableKey: 'orders', widths: { name: 120 } });
  });
  act(() => {
    result.current({ tableKey: 'people', widths: { name: 240 } });
  });
};

beforeEach(() => {
  persistCookie.mockClear();
});

describe('useSaveTableWidths', () => {
  it('keeps the tables saved before in the one cookie of the app', () => {
    saveTwoTables(true);

    const [entry] = persistCookie.mock.lastCall?.[0] ?? [];
    const saved = parseTableWidths(entry?.value);

    expect(entry?.key).toBe('shop-table-widths');
    expect(
      ['orders', 'people'].map((tableKey) =>
        readTableWidths({ columnKeys: ['name'], saved, tableKey }),
      ),
    ).toStrictEqual([{ name: 120 }, { name: 240 }]);
  });

  it('saves through a fetcher of its own', () => {
    saveTwoTables(true);

    expect(usePersistCookieAction).toHaveBeenCalledWith({
      fetcherKey: 'persist-table-widths',
    });
  });

  it('writes no cookie where the settings are not saved', () => {
    saveTwoTables(false);

    expect(persistCookie).not.toHaveBeenCalled();
  });
});
