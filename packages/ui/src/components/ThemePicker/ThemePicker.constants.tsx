import type { ReactNode } from 'react';

import type { ThemePreference } from '#ui/types/theme.types';

import { MonitorIcon, MoonIcon, SunIcon } from '#ui/components/Icons';

const ICON_SIZE = 20;

export const THEME_ICONS: Readonly<Record<ThemePreference, ReactNode>> = {
  dark: <MoonIcon size={ICON_SIZE} />,
  light: <SunIcon size={ICON_SIZE} />,
  system: <MonitorIcon size={ICON_SIZE} />,
};
