import type { ReactNode } from 'react';

import type { LabelOverrides } from '#ui/contexts/LabelsContext';
import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type { ThemeMode, ThemeOverrides } from '#ui/types/theme.types';

export type AppProvidersLoaderData = {
  readonly globalSettings?: GlobalSettingsState;
  readonly theme?: ThemeMode;
};

export type AppProvidersProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly defaultTheme?: ThemeMode;
  /** The texts for the reader's language. Anything left out stays in English. */
  readonly labels?: LabelOverrides;
  readonly themeOverrides?: ThemeOverrides;
};
