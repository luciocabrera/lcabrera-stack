import type { ReactNode } from 'react';

import type { TStore } from '#ui/hooks';
import type { GlobalSettingsState } from '#ui/types/globalSettings.types';

export type GlobalSettingsContextValue = {
  readonly appId?: string;
  readonly isPersisted: boolean;
  readonly settingsStore: TStore<GlobalSettingsState>;
};

export type GlobalSettingsProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly initialSettings?: GlobalSettingsState;
  /** `false` keeps a change on the page and out of the cookie. Default `true`. */
  readonly isPersisted?: boolean;
};
