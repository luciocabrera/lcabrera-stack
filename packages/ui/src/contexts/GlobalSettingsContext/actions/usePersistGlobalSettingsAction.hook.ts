import type { GlobalSettingsState } from '#ui/types/globalSettings.types';

import { usePersistCookieAction } from '#ui/hooks/usePersistCookieAction.hook';
import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';
import {
  GLOBAL_SETTINGS_COOKIE_KEY,
  serializeGlobalSettingsForCookie,
} from '#ui/utils/globalSettings';
import { getAppScopedCookieKey } from '#ui/utils/storage';

import { useGlobalSettingsContextValue } from '../useGlobalSettingsContextValue.hook';

export const usePersistGlobalSettingsAction = () => {
  const { appId, isPersisted } = useGlobalSettingsContextValue();
  const persistCookie = usePersistCookieAction({
    fetcherKey: 'persist-global-settings',
  });

  return (settings: GlobalSettingsState) => {
    if (!isPersisted) return;

    persistCookie([
      buildPersistCookieEntry({
        key: getAppScopedCookieKey({ appId, key: GLOBAL_SETTINGS_COOKIE_KEY }),
        value: serializeGlobalSettingsForCookie({ settings }),
      }),
    ]);
  };
};
