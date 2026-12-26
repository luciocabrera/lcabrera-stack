// @vitest-environment jsdom

import type { ComponentProps, ReactElement } from 'react';
import type { ActionFunctionArgs } from 'react-router';

import * as stylex from '@stylexjs/stylex';
import { fireEvent, within } from '@testing-library/react';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

vi.mock('react-router', async () => {
  const renderNothing = vi.fn();
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');

  return {
    ...actual,
    Links: renderNothing,
    Meta: renderNothing,
    Scripts: renderNothing,
    ScrollRestoration: renderNothing,
  };
});

vi.unmock('#ui/hooks/useTheme.hook');

import type { ThemeStyles } from '#ui/types/theme.types';

import { AppBackground } from '#ui/components/AppBackground';
import { colorSchemes } from '#ui/components/AppBackground/AppBackground.stylex';
import { AppProviders } from '#ui/components/AppProviders';
import { ThemePicker } from '#ui/components/ThemePicker';
import { documentColors } from '#ui/design-system/tokens/colors.stylex';
import { stickyHeaderStyles } from '#ui/design-system/tokens/stickyHeader.stylex';
import { action } from '#ui/routing/actions/persist-cookie.action';
import { getRootLoaderData } from '#ui/routing/shared/getRootLoaderData.util';
import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';
import { stubDeviceColorScheme } from '#ui/utils/tests/stubDeviceColorScheme.util';
import { pickedThemeStore } from '#ui/utils/theme/pickedTheme.store';

import { AppDocument } from './AppDocument.component';

const APP_ID = 'my-app';

const PAGE = 'https://example.test/orders';

const [, INK, FOREST] = NAMED_THEMES.options;

const classesOf = (styles: ThemeStyles | undefined) =>
  (stylex.props(styles).className ?? '').split(' ').filter(Boolean);

const readRootData = (cookie: string) =>
  getRootLoaderData({
    appId: APP_ID,
    request: new Request(PAGE, { headers: { Cookie: cookie } }),
    themes: NAMED_THEMES,
  });

const renderApp = (cookie: string) => {
  const rootData = readRootData(cookie);
  const pageLoader = vi.fn(() => ({}));
  const router = createMemoryRouter(
    [
      {
        element: (
          <AppProviders appId={APP_ID} themes={NAMED_THEMES}>
            <AppBackground>
              <p>Content</p>
            </AppBackground>
          </AppProviders>
        ),
        id: 'root',
        loader: pageLoader,
        path: '/',
      },
    ],
    { hydrationData: { loaderData: { root: rootData } } },
  );
  const tree = (
    <AppDocument
      customStylex={stickyHeaderStyles.root}
      rootData={rootData}
      themes={NAMED_THEMES}
    >
      <header>
        <ThemePicker isIconOnly label='Tema' language='es' />
      </header>
      <RouterProvider router={router} />
    </AppDocument>
  );

  return { pageLoader, tree };
};

const serve = (tree: ReactElement) => {
  const served = new DOMParser().parseFromString(
    renderToString(tree),
    'text/html',
  );

  document.replaceChildren(served.documentElement);
};

const readPage = () => {
  const surface = within(document.body).getByText('Content').parentElement
    ?.parentElement;

  return {
    base: [...(surface?.parentElement?.classList ?? [])],
    html: [...document.documentElement.classList],
    surface: [...(surface?.classList ?? [])],
  };
};

const hydrate = async (tree: ReactElement) => {
  const onRecoverableError = vi.fn();
  const root = await act(async () =>
    hydrateRoot(document, tree, { onRecoverableError }),
  );

  return { onRecoverableError, root };
};

const jar = { cookie: '' };

const saveInJar = async (...args: readonly [string, RequestInit]) => {
  const [path, init] = args;
  const response = await action({
    request: new Request(new URL(path, PAGE), {
      ...init,
      headers: { 'Sec-Fetch-Site': 'same-origin' },
    }),
  } as ActionFunctionArgs);

  jar.cookie = response.headers.get('Set-Cookie')?.split(';', 1)[0] ?? '';

  return response;
};

beforeEach(() => {
  jar.cookie = '';
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', vi.fn(saveInJar));
  stubDeviceColorScheme('light');
});

afterEach(() => {
  pickedThemeStore.clear();
  vi.unstubAllGlobals();
});

describe('AppDocument with named themes', () => {
  it.each([
    { cookie: 'my-app-theme=ink', mode: 'dark', styles: INK?.styles },
    { cookie: 'my-app-theme=forest', mode: 'dark', styles: FOREST?.styles },
    { cookie: 'my-app-theme=paper', mode: 'light', styles: undefined },
    { cookie: 'my-app-theme=removed', mode: 'light', styles: undefined },
    { cookie: '', mode: 'light', styles: undefined },
  ] as const)(
    'serves the $mode theme of "$cookie" on html and on the app surface, and hydrates it as it is',
    async ({ cookie, mode, styles }) => {
      const { tree } = renderApp(cookie);

      serve(tree);

      const served = readPage();
      const { onRecoverableError, root } = await hydrate(tree);

      expect(served.html).toEqual([
        ...classesOf(stickyHeaderStyles.root),
        ...classesOf(colorSchemes[mode]),
        ...classesOf(documentColors[mode]),
        ...classesOf(styles),
      ]);
      expect(served.base).toEqual(
        expect.arrayContaining(classesOf(colorSchemes[mode])),
      );
      expect(served.surface).toEqual(
        expect.arrayContaining(classesOf(styles).slice(0, 1)),
      );
      expect(readPage()).toEqual(served);
      expect(onRecoverableError).not.toHaveBeenCalled();

      await act(async () => root.unmount());
    },
  );

  it.each(['light', 'dark'] as const)(
    'serves the same html for system on a %s device, with both schemes and no built-in mode',
    async (scheme) => {
      stubDeviceColorScheme(scheme);
      const { tree } = renderApp('my-app-theme=system');

      serve(tree);

      const { html } = readPage();
      const { onRecoverableError, root } = await hydrate(tree);

      expect(html).toEqual([
        ...classesOf(stickyHeaderStyles.root),
        ...classesOf(colorSchemes.system),
        ...classesOf(NAMED_THEMES.system?.styles),
      ]);
      expect(readPage().html).toEqual(html);
      expect(onRecoverableError).not.toHaveBeenCalled();

      await act(async () => root.unmount());
    },
  );

  it('changes html and the app surface together, saves the key and runs no loader', async () => {
    const { pageLoader, tree } = renderApp('');

    serve(tree);

    const { root } = await hydrate(tree);

    pageLoader.mockClear();

    const picker = within(document.body).getByRole<HTMLSelectElement>(
      'combobox',
      {
        name: 'Tema',
      },
    );

    expect([...picker.options].map(({ text }) => text)).toEqual([
      'Papel',
      'Ink',
      'Bosque',
      'Dispositivo',
    ]);

    fireEvent.change(picker, { target: { value: 'ink' } });

    const { base, html, surface } = readPage();
    const [inkClass] = classesOf(INK?.styles);

    expect(html).toContain(inkClass);
    expect(html).toEqual(
      expect.arrayContaining(classesOf(documentColors.dark)),
    );
    expect(surface).toContain(inkClass);
    expect(base).toEqual(expect.arrayContaining(classesOf(colorSchemes.dark)));

    await vi.waitFor(() => {
      expect(jar.cookie).toBe('my-app-theme=ink');
    });

    expect(pageLoader).not.toHaveBeenCalled();

    await act(async () => root.unmount());
    pickedThemeStore.clear();
    serve(renderApp(jar.cookie).tree);

    expect(readPage()).toEqual({ base, html, surface });
  });

  it('starts on the default theme when the document has no root data', () => {
    serve(<AppDocument themes={NAMED_THEMES}>Down</AppDocument>);

    expect([...document.documentElement.classList]).toEqual([
      ...classesOf(colorSchemes.light),
      ...classesOf(documentColors.light),
    ]);
  });

  it('takes with themes only the root data of a loader that was given them too', () => {
    type Props = ComponentProps<typeof AppDocument>;

    const args = { appId: APP_ID, request: new Request(PAGE) };
    const withThemes = getRootLoaderData({ ...args, themes: NAMED_THEMES });
    const withoutThemes = getRootLoaderData(args);

    expectTypeOf<{
      children: string;
      rootData: typeof withThemes;
      themes: typeof NAMED_THEMES;
    }>().toExtend<Props>();
    expectTypeOf<{
      children: string;
      rootData: typeof withoutThemes;
    }>().toExtend<Props>();
    expectTypeOf<{
      children: string;
      rootData: typeof withoutThemes;
      themes: typeof NAMED_THEMES;
    }>().not.toExtend<Props>();
    expect([
      Object.hasOwn(withThemes, 'appId'),
      Object.hasOwn(withoutThemes, 'appId'),
    ]).toEqual([true, false]);
  });

  it('takes without themes any root data that agrees on the nonce and the language', () => {
    type Props = ComponentProps<typeof AppDocument>;

    type WithRootData<TRootData> = {
      readonly children: string;
      readonly rootData: TRootData;
    };

    expectTypeOf<
      WithRootData<{ language: string; theme: null | string }>
    >().toExtend<Props>();
    expectTypeOf<
      WithRootData<{ language: string; theme: { name: string } }>
    >().toExtend<Props>();
    expectTypeOf<
      WithRootData<{ appId: number; language: string }>
    >().toExtend<Props>();
    expectTypeOf<WithRootData<{ language: number }>>().not.toExtend<Props>();

    const ownData = { appId: 7, language: 'es', theme: { name: 'mine' } };

    serve(<AppDocument rootData={ownData}>Page</AppDocument>);

    expect(document.documentElement.lang).toBe('es');
    expect(document.documentElement.className).toBe('');
  });
});
