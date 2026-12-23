// @vitest-environment jsdom

import type { ReactNode } from 'react';
import type { ActionFunctionArgs } from 'react-router';

import { act, renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TablePersistenceConfig } from '#ui/components/Table/Table.types';

import { usePersistColumnSizingAction } from '#ui/components/Table/contexts/TableConfig/columns/actions/hooks/usePersistColumnSizingAction.hook';
import { usePersistTableStateAction } from '#ui/components/Table/contexts/TableConfig/columns/actions/hooks/usePersistTableStateAction.hook';
import { usePersistTableUiFlagsAction } from '#ui/components/Table/contexts/TableConfig/meta/actions/usePersistTableUiFlagsAction.hook';
import { buildUiFlagsCookieEntry } from '#ui/components/Table/contexts/TableConfig/meta/actions/utils';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { usePersistGlobalSettingsAction } from '#ui/contexts/GlobalSettingsContext/actions/usePersistGlobalSettingsAction.hook';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { LanguageContext } from '#ui/contexts/LanguageContext';
import { useLanguage } from '#ui/hooks/useLanguage.hook';
import { saveLanguagePreference } from '#ui/utils/language/saveLanguagePreference.service';
import { TablePersistenceWrapper } from '#ui/utils/tests/tablePersistenceWrapper.util';
import { setThemeCookie } from '#ui/utils/theme/setThemeCookie.service';

import { action } from './persist-cookie.action';

type SendAsBrowserArgs = {
  readonly body: FormData;
  readonly path: string;
};

type WrapperProps = {
  readonly children: ReactNode;
};

const BROWSER_ORIGIN = 'https://app.test';

const SERVER_ORIGIN = 'http://app.test';

const { submitMock } = vi.hoisted(() => ({
  submitMock:
    vi.fn<
      (
        data: Readonly<Record<string, string>>,
        options: { readonly action: string },
      ) => void
    >(),
}));

const { tableState } = vi.hoisted(() => ({
  tableState: {
    columns: { columnSizing: { id: 120 } } as Record<string, unknown>,
    meta: { appId: 'my-app', persistenceKey: 'grid' } as Record<
      string,
      unknown
    >,
  },
}));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useFetcher: () => ({ submit: submitMock }),
  useLocation: () => ({ pathname: '/grid', search: '?page=1' }),
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({
      columnsStore: { get: () => tableState.columns },
      groupingStore: { get: () => ({ totalsPlacement: 'bottom' }) },
      metaStore: { get: () => tableState.meta },
    }),
  }),
);

vi.mock('#ui/contexts/NotificationContext/actions', () => ({
  useNotifyAction: () => () => undefined,
}));

const sendAsBrowser = ({ body, path }: SendAsBrowserArgs) =>
  action({
    request: new Request(`${SERVER_ORIGIN}${path}`, {
      body,
      headers: { Origin: BROWSER_ORIGIN, 'Sec-Fetch-Site': 'same-origin' },
      method: 'POST',
    }),
  } as ActionFunctionArgs);

const sendSubmissions = () =>
  Promise.all(
    submitMock.mock.calls.map(([data, options]) => {
      const body = new FormData();

      for (const [name, value] of Object.entries(data)) {
        body.set(name, value);
      }

      return sendAsBrowser({ body, path: options.action });
    }),
  );

const toCookieNames = (response: Response) =>
  response.headers.getSetCookie().map((cookie) => cookie.split('=', 1)[0]);

const expectPersisted = async (cookieName: string) => {
  const responses = await sendSubmissions();

  expect(responses).not.toHaveLength(0);
  expect(responses.map(({ status }) => status)).not.toContain(400);
  expect(responses.map(({ status }) => status)).not.toContain(403);
  expect(responses.flatMap((response) => toCookieNames(response))).toContain(
    cookieName,
  );
};

const TableWrapper = ({ children }: WrapperProps) => (
  <TablePersistenceWrapper>{children}</TablePersistenceWrapper>
);

const SLICE_VALUES: readonly {
  readonly slice: keyof TablePersistenceConfig;
  readonly valueSlice: unknown;
}[] = [
  { slice: 'sorting', valueSlice: [{ columnKey: 'id', direction: 'asc' }] },
  { slice: 'columnFilters', valueSlice: { name: ['a'] } },
  { slice: 'columnOrder', valueSlice: ['id', 'name'] },
  { slice: 'columnPinning', valueSlice: { left: ['id'], right: [] } },
  { slice: 'columnSizing', valueSlice: { id: 120 } },
  { slice: 'columnVisibility', valueSlice: new Set(['id']) },
];

describe('persist-cookie.action, fed by the package’s own callers behind a TLS proxy', () => {
  beforeEach(() => {
    submitMock.mockReset();
    tableState.meta = { appId: 'my-app', persistenceKey: 'grid' };
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    { appId: 'my-app', cookieName: 'my-app-theme', preference: 'dark' },
    { appId: 'my-app', cookieName: 'my-app-theme', preference: 'light' },
    { appId: 'my-app', cookieName: 'my-app-theme', preference: 'system' },
    { appId: undefined, cookieName: 'theme', preference: 'dark' },
  ] as const)(
    'persists setThemeCookie for appId $appId and $preference',
    async ({ appId, cookieName, preference }) => {
      const fetchMock = vi.fn<
        (path: string, init: { readonly body: FormData }) => Promise<Response>
      >(() => Promise.resolve(new Response(undefined)));
      vi.stubGlobal('fetch', fetchMock);

      setThemeCookie({ appId, preference });

      const [path = '', init] = fetchMock.mock.calls[0] ?? [];
      const response = await sendAsBrowser({
        body: init?.body ?? new FormData(),
        path,
      });

      expect(response.status).toBe(204);
      expect(toCookieNames(response)).toEqual([cookieName]);
    },
  );

  it.each([
    { appId: 'my-app', cookieName: 'my-app-language' },
    { appId: undefined, cookieName: 'language' },
  ])(
    'persists saveLanguagePreference for appId $appId',
    async ({ appId, cookieName }) => {
      const fetchMock = vi.fn<
        (path: string, init: { readonly body: FormData }) => Promise<Response>
      >(() => Promise.resolve(new Response(undefined)));
      vi.stubGlobal('fetch', fetchMock);
      vi.stubGlobal('location', new URL('/es/page?view=2', BROWSER_ORIGIN));

      await saveLanguagePreference({ appId, language: 'en' });

      const [path = '', init] = fetchMock.mock.calls[0] ?? [];
      const response = await sendAsBrowser({
        body: init?.body ?? new FormData(),
        path,
      });

      expect(response.status).toBe(204);
      expect(toCookieNames(response)).toEqual([cookieName]);
    },
  );

  it('persists useLanguage', async () => {
    const { result } = renderHook(() => useLanguage(), {
      wrapper: ({ children }: WrapperProps) => (
        <LanguageContext value={{ appId: 'my-app', language: 'en' }}>
          {children}
        </LanguageContext>
      ),
    });

    act(() => {
      result.current.setLanguage('nl');
    });

    await expectPersisted('my-app-language');
  });

  it('persists usePersistGlobalSettingsAction', async () => {
    const { result } = renderHook(() => usePersistGlobalSettingsAction(), {
      wrapper: ({ children }: WrapperProps) => (
        <GlobalSettingsProvider appId='my-app'>
          {children}
        </GlobalSettingsProvider>
      ),
    });

    act(() => {
      result.current({
        ...INITIAL_GLOBAL_SETTINGS,
        navigation: { size: 'small' },
      });
    });

    await expectPersisted('my-app-global-settings');
  });

  it.each(SLICE_VALUES)(
    'persists the $slice slice through usePersistTableStateAction',
    async ({ slice, valueSlice }) => {
      const { result } = renderHook(() => usePersistTableStateAction(), {
        wrapper: TableWrapper,
      });

      act(() => {
        result.current({
          persistenceKey: 'grid',
          searchParamKey: slice,
          searchParamValue: 'changed',
          slice,
          valueSlice,
        });
      });

      await expectPersisted(`table-state-my-app-grid-${slice}`);
    },
  );

  it('persists a table slice for a table outside any appId', async () => {
    tableState.meta = { persistenceKey: 'grid' };
    const { result } = renderHook(() => usePersistTableStateAction(), {
      wrapper: TableWrapper,
    });

    act(() => {
      result.current({
        persistenceKey: 'grid',
        slice: 'sorting',
        valueSlice: [],
      });
    });

    await expectPersisted('table-state-grid-sorting');
  });

  it('persists usePersistColumnSizingAction', async () => {
    const { result } = renderHook(() => usePersistColumnSizingAction(), {
      wrapper: TableWrapper,
    });

    act(() => {
      result.current();
    });

    await expectPersisted('table-state-my-app-grid-columnSizing');
  });

  it('persists usePersistTableUiFlagsAction', async () => {
    const { result } = renderHook(() => usePersistTableUiFlagsAction(), {
      wrapper: TableWrapper,
    });

    act(() => {
      result.current({
        currentState: { appId: 'my-app', persistenceKey: 'grid' },
        nextStatePatch: { isTableSettingsOpen: true },
      });
    });

    await expectPersisted('table-state-my-app-grid-uiFlags');
  });

  it('persists the UI flags a table state write carries along', async () => {
    const uiFlagsEntry = buildUiFlagsCookieEntry({
      currentState: { appId: 'my-app', persistenceKey: 'grid' },
      nextStatePatch: { isTableSettingsOpen: false },
    });
    const { result } = renderHook(() => usePersistTableStateAction(), {
      wrapper: TableWrapper,
    });

    act(() => {
      result.current({
        cookieEntries: uiFlagsEntry ? [uiFlagsEntry] : [],
        entries: [{ searchParamKey: 'grouping', searchParamValue: 'name' }],
      });
    });

    await expectPersisted('table-state-my-app-grid-uiFlags');
  });
});
