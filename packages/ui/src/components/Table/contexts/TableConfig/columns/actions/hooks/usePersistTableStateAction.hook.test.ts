// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TablePersistenceConfig } from '#ui/components/Table/Table.types';

import { TablePersistenceContext } from '#ui/components/Table/contexts/TableConfig/TablePersistenceContext.context';
import { MAX_COOKIE_ENTRY_VALUE_LENGTH } from '#ui/constants/globalSettings.constants';
import { TablePersistenceWrapper } from '#ui/utils/tests/tablePersistenceWrapper.util';

import { usePersistTableStateAction } from './usePersistTableStateAction.hook';

const { notifyMock, serializeStateSliceMock, submitMock } = vi.hoisted(() => ({
  notifyMock: vi.fn(),
  serializeStateSliceMock: vi.fn(),
  submitMock: vi.fn(),
}));
const { mockUseFetcher, mockUseLocation } = vi.hoisted(() => ({
  mockUseFetcher: () => ({ submit: submitMock }),
  mockUseLocation: () => ({
    pathname: '/enterprise-orders',
    search: '?page=2',
  }),
}));

const { metaStoreGetMock } = vi.hoisted(() => ({
  metaStoreGetMock: vi.fn<() => Record<string, unknown> | undefined>(
    () => ({}),
  ),
}));

vi.mock('react-router', () => ({
  useFetcher: mockUseFetcher,
  useLocation: mockUseLocation,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({
      metaStore: { get: metaStoreGetMock },
    }),
  }),
);

vi.mock('#ui/components/Table/utils', () => ({
  serializeStateSlice: serializeStateSliceMock,
}));

vi.mock('#ui/contexts/NotificationContext/actions', () => ({
  useNotifyAction: () => notifyMock,
}));

const renderPersistTableState = () =>
  renderHook(() => usePersistTableStateAction(), {
    wrapper: TablePersistenceWrapper,
  });

describe('usePersistTableStateAction', () => {
  beforeEach(() => {
    notifyMock.mockReset();
    serializeStateSliceMock.mockReset();
    submitMock.mockReset();
    metaStoreGetMock.mockReset();
    metaStoreGetMock.mockReturnValue({});
  });

  it('serializes and submits a single persistence entry', () => {
    const slice: keyof TablePersistenceConfig = 'sorting';

    serializeStateSliceMock.mockReturnValue({
      key: 'orders:sorting',
      value: '[{"columnKey":"id","direction":"asc"}]',
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        persistenceKey: 'orders',
        searchParamKey: 'sort',
        searchParamValue: 'id:asc',
        slice,
        valueSlice: [{ columnKey: 'id', direction: 'asc' }],
      });
    });

    expect(serializeStateSliceMock).toHaveBeenCalledWith({
      persistenceKey: 'orders',
      slice,
      value: [{ columnKey: 'id', direction: 'asc' }],
    });
    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: JSON.stringify([
          {
            key: 'orders:sorting',
            searchParamKey: 'sort',
            searchParamValue: 'id:asc',
            value: '[{"columnKey":"id","direction":"asc"}]',
          },
        ]),
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it('submits an extra cookie entry on the same request as the grid state', () => {
    serializeStateSliceMock.mockReturnValue({
      key: 'orders:sorting',
      value: '[{"columnKey":"id","direction":"asc"}]',
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        cookieEntries: [
          {
            key: 'orders-ui-flags',
            searchParamKey: '',
            searchParamValue: '',
            value: '{"value":{"isTableSettingsOpen":false}}',
          },
        ],
        entries: [
          {
            persistenceKey: 'orders',
            searchParamKey: 'sort',
            searchParamValue: 'id:asc',
            slice: 'sorting',
            valueSlice: [{ columnKey: 'id', direction: 'asc' }],
          },
        ],
      });
    });

    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: JSON.stringify([
          {
            key: 'orders:sorting',
            searchParamKey: 'sort',
            searchParamValue: 'id:asc',
            value: '[{"columnKey":"id","direction":"asc"}]',
          },
          {
            key: 'orders-ui-flags',
            searchParamKey: '',
            searchParamValue: '',
            value: '{"value":{"isTableSettingsOpen":false}}',
          },
        ]),
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it('persists to the cookie only, never to sessionStorage', () => {
    serializeStateSliceMock.mockReturnValue({
      key: 'orders:sorting',
      value: '[{"columnKey":"id","direction":"asc"}]',
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        persistenceKey: 'orders',
        slice: 'sorting',
        valueSlice: [{ columnKey: 'id', direction: 'asc' }],
      });
    });

    expect(submitMock).toHaveBeenCalledTimes(1);
  });

  it('serializes batch entries and fills optional search params with empty strings', () => {
    const sliceOne: keyof TablePersistenceConfig = 'columnFilters';
    const sliceTwo: keyof TablePersistenceConfig = 'columnOrder';

    serializeStateSliceMock
      .mockReturnValueOnce({
        key: 'orders:filters',
        value: '{"status":"active"}',
      })
      .mockReturnValueOnce({
        key: 'orders:order',
        value: '["id","status"]',
      });

    const { result } = renderPersistTableState();

    act(() => {
      result.current([
        {
          persistenceKey: 'orders',
          slice: sliceOne,
          valueSlice: { status: 'active' },
        },
        {
          persistenceKey: 'orders',
          searchParamKey: 'columns',
          searchParamValue: 'id,status',
          slice: sliceTwo,
          valueSlice: ['id', 'status'],
        },
      ]);
    });

    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: JSON.stringify([
          {
            key: 'orders:filters',
            searchParamKey: '',
            searchParamValue: '',
            value: '{"status":"active"}',
          },
          {
            key: 'orders:order',
            searchParamKey: 'columns',
            searchParamValue: 'id,status',
            value: '["id","status"]',
          },
        ]),
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it('blocks oversized entries before cookie persistence', () => {
    serializeStateSliceMock.mockReturnValue({
      key: 'orders:filters',
      value: 'x'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1),
    });

    const { result } = renderPersistTableState();

    let isPersistenceResult = true;

    act(() => {
      isPersistenceResult = result.current({
        persistenceKey: 'orders',
        searchParamKey: 'filters',
        searchParamValue: '{"status":"active"}',
        slice: 'columnFilters',
        valueSlice: { status: 'active' },
      });
    });

    expect(isPersistenceResult).toBe(false);
    expect(notifyMock).toHaveBeenCalledWith({
      durationMs: 10_000,
      message:
        'This table state is too large to save safely. Remove some filters or sorting before applying the change.',
      title: 'Table state too large',
      variant: 'error',
    });
    expect(submitMock).not.toHaveBeenCalled();
  });

  it('says nothing about a silent change and still persists it', () => {
    serializeStateSliceMock.mockReturnValue({
      key: 'orders:sorting',
      value: '[]',
    });

    const { result } = renderPersistTableState();
    const entries = [
      { persistenceKey: 'orders', slice: 'sorting', valueSlice: [] },
    ] as const;

    act(() => {
      result.current({ entries, isSilent: true });
    });

    expect(notifyMock).not.toHaveBeenCalled();
    expect(submitMock).toHaveBeenCalledTimes(1);

    act(() => {
      result.current({ entries });
    });

    expect(notifyMock).toHaveBeenCalledWith(
      expect.objectContaining({ variant: 'success' }),
    );
    expect(submitMock.mock.calls[1]).toStrictEqual(submitMock.mock.calls[0]);
  });

  it.each([
    { persister: 'tableSearch', searchStep: 'add' },
    { persister: 'tableSearchChange', searchStep: 'replace' },
    { persister: 'tableState', searchStep: undefined },
  ] as const)(
    'sends a change with the step $searchStep through $persister, whatever the message',
    ({ persister, searchStep }) => {
      serializeStateSliceMock.mockReturnValue({ key: 'orders:x', value: '[]' });

      const persistence = {
        columnSizing: vi.fn(),
        tableSearch: vi.fn(),
        tableSearchChange: vi.fn(),
        tableState: vi.fn(),
        uiFlags: vi.fn(),
      };
      const { result } = renderHook(() => usePersistTableStateAction(), {
        wrapper: ({ children }) =>
          createElement(
            TablePersistenceContext,
            { value: persistence },
            children,
          ),
      });
      const entries = [
        { persistenceKey: 'orders', slice: 'sorting', valueSlice: [] },
      ] as const;

      act(() => {
        result.current({ entries, isSilent: true, searchStep });
      });

      expect(notifyMock).not.toHaveBeenCalled();

      act(() => {
        result.current({ entries, searchStep });
      });

      expect(notifyMock).toHaveBeenCalledTimes(1);
      expect(
        Object.entries(persistence)
          .filter(([, send]) => send.mock.calls.length > 0)
          .map(([name, send]) => [name, send.mock.calls.length]),
      ).toStrictEqual([[persister, 2]]);
    },
  );

  it('still says when a silent change is too large to save', () => {
    serializeStateSliceMock.mockReturnValue({
      key: 'orders:filters',
      value: 'x'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1),
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        entries: [
          { persistenceKey: 'orders', slice: 'sorting', valueSlice: [] },
        ],
        isSilent: true,
        searchStep: 'replace',
      });
    });

    expect(notifyMock).toHaveBeenCalledTimes(1);
    expect(notifyMock).toHaveBeenCalledWith(
      expect.objectContaining({ variant: 'error' }),
    );
    expect(submitMock).not.toHaveBeenCalled();
  });

  it('writes a nested table’s params under the nested prefix', () => {
    metaStoreGetMock.mockReturnValue({ isUrlStateNested: true });
    serializeStateSliceMock.mockReturnValue({
      key: 'orders-group:filters',
      value: '{"status":"active"}',
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        persistenceKey: 'orders-group',
        searchParamKey: 'filters',
        searchParamValue: '{"status":"active"}',
        slice: 'columnFilters',
        valueSlice: { status: 'active' },
      });
    });

    expect(submitMock).toHaveBeenCalledWith(
      {
        currentUrl: '/enterprise-orders?page=2',
        entries: JSON.stringify([
          {
            key: 'orders-group:filters',
            searchParamKey: 'nested.filters',
            searchParamValue: '{"status":"active"}',
            value: '{"status":"active"}',
          },
        ]),
      },
      { action: '/_action/persist-cookie', method: 'POST' },
    );
  });

  it('leaves an ordinary table’s params unprefixed', () => {
    metaStoreGetMock.mockReturnValue({});
    serializeStateSliceMock.mockReturnValue({
      key: 'orders:filters',
      value: '{"status":"active"}',
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        persistenceKey: 'orders',
        searchParamKey: 'filters',
        searchParamValue: '{"status":"active"}',
        slice: 'columnFilters',
        valueSlice: { status: 'active' },
      });
    });

    expect(submitMock.mock.calls[0]?.[0].entries).toContain(
      '"searchParamKey":"filters"',
    );
  });

  it('scopes serialization with the appId from the meta store', () => {
    metaStoreGetMock.mockReturnValue({ appId: 'admin-system' });
    serializeStateSliceMock.mockReturnValue({
      key: 'table-state-admin-system-orders-sorting',
      value: '[]',
    });

    const { result } = renderPersistTableState();

    act(() => {
      result.current({
        persistenceKey: 'orders',
        slice: 'sorting',
        valueSlice: [],
      });
    });

    expect(serializeStateSliceMock).toHaveBeenCalledWith({
      appId: 'admin-system',
      persistenceKey: 'orders',
      slice: 'sorting',
      value: [],
    });
  });
  it('applies the change in memory, submitting and notifying nothing, with no layout persistence above it', () => {
    const { result } = renderHook(() => usePersistTableStateAction());

    let isApplied = false;

    act(() => {
      isApplied = result.current({
        persistenceKey: 'orders',
        slice: 'sorting',
        valueSlice: [],
      });
    });

    expect(isApplied).toBe(true);
    expect(serializeStateSliceMock).not.toHaveBeenCalled();
    expect(notifyMock).not.toHaveBeenCalled();
    expect(submitMock).not.toHaveBeenCalled();
  });

  describe('a transient column layout', () => {
    it('drops the state slices and keeps the URL params', () => {
      metaStoreGetMock.mockReturnValue({ isColumnLayoutTransient: true });
      serializeStateSliceMock.mockReturnValue({
        key: 'orders-group:columnOrder',
        value: '["id"]',
      });

      const { result } = renderPersistTableState();

      act(() => {
        result.current([
          {
            searchParamKey: 'filters',
            searchParamValue: '{"status":"active"}',
          },
          {
            persistenceKey: 'orders-group',
            slice: 'columnOrder',
            valueSlice: ['id'],
          },
        ]);
      });

      expect(serializeStateSliceMock).not.toHaveBeenCalled();
      expect(notifyMock).toHaveBeenCalledTimes(1);
      expect(submitMock).toHaveBeenCalledWith(
        {
          currentUrl: '/enterprise-orders?page=2',
          entries: JSON.stringify([
            {
              searchParamKey: 'filters',
              searchParamValue: '{"status":"active"}',
            },
          ]),
        },
        { action: '/_action/persist-cookie', method: 'POST' },
      );
    });

    it('keeps the URL half of an entry that carries both', () => {
      metaStoreGetMock.mockReturnValue({ isColumnLayoutTransient: true });
      serializeStateSliceMock.mockReturnValue({
        key: 'orders-group:columnFilters',
        value: '{"status":"active"}',
      });

      const { result } = renderPersistTableState();

      act(() => {
        result.current({
          persistenceKey: 'orders-group',
          searchParamKey: 'filters',
          searchParamValue: '{"status":"active"}',
          slice: 'columnFilters',
          valueSlice: { status: 'active' },
        });
      });

      expect(serializeStateSliceMock).not.toHaveBeenCalled();
      expect(submitMock).toHaveBeenCalledWith(
        {
          currentUrl: '/enterprise-orders?page=2',
          entries: JSON.stringify([
            {
              searchParamKey: 'filters',
              searchParamValue: '{"status":"active"}',
            },
          ]),
        },
        { action: '/_action/persist-cookie', method: 'POST' },
      );
    });

    it('writes nothing, and claims nothing, when every entry was a layout slice', () => {
      metaStoreGetMock.mockReturnValue({ isColumnLayoutTransient: true });

      const { result } = renderPersistTableState();

      act(() => {
        result.current({
          persistenceKey: 'orders-group',
          slice: 'columnPinning',
          valueSlice: { left: ['id'], right: [] },
        });
      });

      expect(submitMock).not.toHaveBeenCalled();
      expect(notifyMock).not.toHaveBeenCalled();
    });

    it('still persists every slice on an ordinary table', () => {
      metaStoreGetMock.mockReturnValue({});
      serializeStateSliceMock.mockReturnValue({
        key: 'orders:columnOrder',
        value: '["id"]',
      });

      const { result } = renderPersistTableState();

      act(() => {
        result.current({
          persistenceKey: 'orders',
          slice: 'columnOrder',
          valueSlice: ['id'],
        });
      });

      expect(submitMock).toHaveBeenCalledTimes(1);
    });
  });
});
