import type { AppThemes } from '@lcabrera/ui';

import { ThemeIcon } from './ThemeIcon';
import { duskColors, sandColors } from './themes.stylex';

export const THEMES: AppThemes = {
  defaultKey: 'light',
  options: [
    {
      colorScheme: 'light',
      key: 'light',
      label: { en: 'Light', es: 'Claro' },
    },
    { colorScheme: 'dark', key: 'dark', label: { en: 'Dark', es: 'Oscuro' } },
    {
      colorScheme: 'light',
      icon: (
        <ThemeIcon path='M2 18c3-5 6-7 9-4s6 3 11-3M2 21h20M17 4a2 2 0 1 0 0 .01' />
      ),
      key: 'sand',
      label: { en: 'Sand', es: 'Arena' },
      styles: sandColors,
    },
    {
      colorScheme: 'dark',
      icon: (
        <ThemeIcon path='M12 10V3m-3 4 3 3 3-3M2 18h20M6 22h12M7 18a5 5 0 0 1 10 0M4 11l1.5 1.5M20 11l-1.5 1.5' />
      ),
      key: 'dusk',
      label: { en: 'Dusk', es: 'Crepúsculo' },
      styles: duskColors,
    },
  ],
  system: {
    dark: 'dark',
    label: { en: 'Device', es: 'Dispositivo' },
    light: 'light',
  },
};
