import { useSyncExternalStore } from 'react';

import type { AppThemes } from '#ui/types/theme.types';

import { findThemeChoice } from '#ui/utils/theme/findThemeChoice.util';
import { pickedThemeStore } from '#ui/utils/theme/pickedTheme.store';

type UseChosenThemeArgs = {
  readonly savedKey?: string;
  readonly themes: AppThemes;
};

export const useChosenTheme = ({ savedKey, themes }: UseChosenThemeArgs) => {
  const pickedKey = useSyncExternalStore(
    pickedThemeStore.subscribe,
    pickedThemeStore.get,
    pickedThemeStore.getServerSnapshot,
  );

  return findThemeChoice({ keys: [pickedKey, savedKey], themes });
};
