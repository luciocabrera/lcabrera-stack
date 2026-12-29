// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { usePersistCookieAction } from './usePersistCookieAction.hook';

const { submitMock } = vi.hoisted(() => ({ submitMock: vi.fn() }));
const { mockUseFetcher, mockUseLocation } = vi.hoisted(() => ({
  mockUseFetcher: vi.fn(() => ({ submit: submitMock })),
  mockUseLocation: () => ({
    pathname: '/enterprise-orders',
    search: '?page=2',
  }),
}));

vi.mock('react-router', () => ({
  useFetcher: mockUseFetcher,
  useLocation: mockUseLocation,
}));

describe('usePersistCookieAction', () => {
  beforeEach(() => {
    submitMock.mockReset();
  });

  it('submits the entries as JSON with the current URL to the persist-cookie action', () => {
    const { result } = renderHook(() =>
      usePersistCookieAction({ fetcherKey: 'persist-x' }),
    );

    const entries = [
      { key: 'k', searchParamKey: '', searchParamValue: '', value: 'v' },
    ];

    act(() => {
      result.current(entries);
    });

    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: JSON.stringify(entries),
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it('marks the submission when the loaders have to run again', () => {
    const { result } = renderHook(() =>
      usePersistCookieAction({
        fetcherKey: 'persist-x',
        shouldRevalidate: true,
      }),
    );

    act(() => {
      result.current([]);
    });

    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: '[]',
        revalidate: 'true',
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it('marks the submission that replaces the history step', () => {
    const { result } = renderHook(() =>
      usePersistCookieAction({ fetcherKey: 'persist-x', shouldReplace: true }),
    );

    act(() => {
      result.current([]);
    });

    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: '[]',
        replace: 'true',
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it.each([
    { address: '/enterprise-orders?sorting=new', search: '?sorting=new' },
    { address: '/app/enterprise-orders?sorting=new', search: '?sorting=new' },
    { address: '/elsewhere?sorting=new', search: '?page=2' },
  ])(
    'sends $search from the address $address, which can be ahead of the rendered location',
    ({ address, search }) => {
      globalThis.history.replaceState(null, '', address);

      const { result } = renderHook(() =>
        usePersistCookieAction({ fetcherKey: 'persist-x' }),
      );

      act(() => {
        result.current([]);
      });
      globalThis.history.replaceState(null, '', '/');

      expect(submitMock).toHaveBeenCalledWith(
        { currentUrl: `/enterprise-orders${search}`, entries: '[]' },
        { action: '/_action/persist-cookie', method: 'POST' },
      );
    },
  );

  it('opens the fetcher under the provided stable key', () => {
    renderHook(() =>
      usePersistCookieAction({ fetcherKey: 'persist-column-sizing' }),
    );

    expect(mockUseFetcher).toHaveBeenCalledWith({
      key: 'persist-column-sizing',
    });
  });
});
