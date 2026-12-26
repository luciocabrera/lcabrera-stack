import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type { ThemeMode } from '#ui/types/theme.types';

import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';

import { getRootLoaderData } from './getRootLoaderData.util';

const read = (cookie: string) =>
  getRootLoaderData({
    appId: 'my-app',
    request: new Request('https://example.test/', {
      headers: { Cookie: cookie },
    }),
    themes: NAMED_THEMES,
  });

describe('getRootLoaderData with named themes', () => {
  it.each([
    { cookie: 'my-app-theme=forest', expected: 'forest', kind: 'an option' },
    { cookie: 'my-app-theme=system', expected: 'system', kind: 'the device' },
    { cookie: 'my-app-theme=removed', expected: undefined, kind: 'no theme' },
    { cookie: 'my-app-theme=dark', expected: undefined, kind: 'no theme' },
    { cookie: 'theme=forest', expected: undefined, kind: 'another app' },
  ])('reads "$cookie" as $kind', ({ cookie, expected }) => {
    expect(read(cookie)).toMatchObject({ appId: 'my-app', theme: expected });
  });

  it('keeps the mode type for an app without named themes', () => {
    const { request } = {
      request: new Request('https://example.test/', {
        headers: { Cookie: 'my-app-theme=dark' },
      }),
    };
    const rootData = getRootLoaderData({ appId: 'my-app', request });

    expectTypeOf(rootData).toEqualTypeOf<{
      cspNonce: string | undefined;
      globalSettings: GlobalSettingsState;
      language: string;
      theme: ThemeMode | undefined;
    }>();
    expectTypeOf(read('').theme).toEqualTypeOf<string | undefined>();
    expect(read('my-app-theme=ink').theme).toBe('ink');
    expect(rootData).not.toHaveProperty('appId');
    expect(rootData.theme).toBe('dark');
  });
});
