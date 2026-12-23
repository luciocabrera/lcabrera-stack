import { describe, expect, it } from 'vite-plus/test';

import { getAppScopedCookieKey } from './getAppScopedCookieKey.util';
import { isAppScopedCookieKey } from './isAppScopedCookieKey.util';

describe('isAppScopedCookieKey', () => {
  it.each([undefined, 'my-app', 'a', 'admin-system'])(
    'recognises what getAppScopedCookieKey builds for appId %s',
    (appId) => {
      const name = getAppScopedCookieKey({ appId, key: 'theme' });

      expect(isAppScopedCookieKey({ key: 'theme', name })).toBe(true);
    },
  );

  it.each(['themes', '-theme', 'my-app-theme-x', 'my-app_theme', 'session'])(
    'rejects %s',
    (name) => {
      expect(isAppScopedCookieKey({ key: 'theme', name })).toBe(false);
    },
  );
});
