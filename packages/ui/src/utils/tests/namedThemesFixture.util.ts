/**
 * Two dark themes, a light one and the one that follows the device, for the named-theme tests.
 */

import type { AppThemes } from '#ui/types/theme.types';

import {
  brandColors,
  brandTypography,
  deviceColors,
} from '#ui/components/AppBackground/AppBackground.fixtures.stylex';

export const NAMED_THEMES: AppThemes = {
  defaultKey: 'paper',
  options: [
    {
      colorScheme: 'light',
      key: 'paper',
      label: { en: 'Paper', es: 'Papel' },
    },
    {
      colorScheme: 'dark',
      key: 'ink',
      label: 'Ink',
      styles: brandColors,
    },
    {
      colorScheme: 'dark',
      key: 'forest',
      label: { en: 'Forest', es: 'Bosque' },
      styles: brandTypography,
    },
  ],
  system: {
    dark: 'forest',
    label: { en: 'Device', es: 'Dispositivo' },
    light: 'paper',
    styles: deviceColors,
  },
};
