import { useStore } from '#ui/hooks';

import type { GlobalSettingsProviderProps } from './GlobalSettingsContext.types';

import { INITIAL_GLOBAL_SETTINGS } from './GlobalSettingsContext.constants';
import { GlobalSettingsContext } from './GlobalSettingsContext.context';

export const GlobalSettingsProvider = ({
  appId,
  children,
  initialSettings = INITIAL_GLOBAL_SETTINGS,
  isPersisted = true,
}: GlobalSettingsProviderProps) => {
  const settingsStore = useStore(initialSettings);

  return (
    <GlobalSettingsContext value={{ appId, isPersisted, settingsStore }}>
      {children}
    </GlobalSettingsContext>
  );
};
