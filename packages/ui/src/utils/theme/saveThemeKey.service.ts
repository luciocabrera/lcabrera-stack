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

  waitingPicks.delete(key);
  savingKeys.add(key);

  try {
    await Promise.allSettled([
      postPersistCookieEntry({
        isNamedTheme: true,
        key,
        searchParamKey: '',
        searchParamValue: '',
        value,
      }),
    ]);
  } finally {
    await saveWaitingPick(key);
  }
};

const saveBeforeLeaving = () => {
  for (const key of waitingPicks.keys()) void saveWaitingPick(key);
};

export const saveThemeKey = async ({ appId, themeKey }: SaveThemeKeyArgs) => {
  const key = getAppScopedCookieKey({ appId, key: THEME_COOKIE_NAME });

  waitingPicks.set(key, themeKey);
  globalThis.addEventListener('pagehide', saveBeforeLeaving);

  if (!savingKeys.has(key)) await saveWaitingPick(key);
};
