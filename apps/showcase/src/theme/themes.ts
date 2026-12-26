import type { AppThemes } from '@lcabrera/ui';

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
      key: 'sand',
      label: { en: 'Sand', es: 'Arena' },
      styles: sandColors,
    },
    {
      colorScheme: 'dark',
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
