import { postPersistCookieEntry } from '#ui/routing/actions/postPersistCookieEntry.service';
import { getAppScopedCookieKey } from '#ui/utils/storage';

import { THEME_COOKIE_NAME } from './theme.constants';

type SaveThemeKeyArgs = {
  readonly appId?: string;
  readonly themeKey: string;
};

const waitingPicks = new Map<string, string>();

const savingKeys = new Set<string>();

const saveWaitingPick = async (key: string) => {
  const value = waitingPicks.get(key);

  if (value === undefined) {
    savingKeys.delete(key);
    return;
  }

  const saveBeforeLeaving = () => {
    void saveWaitingPick(key);
  };

  waitingPicks.delete(key);
  savingKeys.add(key);
  globalThis.addEventListener('pagehide', saveBeforeLeaving);

  await Promise.allSettled([
    postPersistCookieEntry({
      isNamedTheme: true,
      key,
      searchParamKey: '',
      searchParamValue: '',
      value,
    }),
  ]);

  globalThis.removeEventListener('pagehide', saveBeforeLeaving);
  await saveWaitingPick(key);
};

export const saveThemeKey = async ({ appId, themeKey }: SaveThemeKeyArgs) => {
  const key = getAppScopedCookieKey({ appId, key: THEME_COOKIE_NAME });

  waitingPicks.set(key, themeKey);

  if (!savingKeys.has(key)) await saveWaitingPick(key);
};
