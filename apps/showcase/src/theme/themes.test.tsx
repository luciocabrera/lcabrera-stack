// @vitest-environment jsdom

import { ThemePicker } from '@lcabrera/ui/components/ThemePicker';
import { NamedThemeProvider } from '@lcabrera/ui/contexts/ThemeContext';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { THEMES } from './themes';

const renderPicker = (language: string) => {
  render(
    <NamedThemeProvider themes={THEMES}>
      <ThemePicker language={language} />
    </NamedThemeProvider>,
  );

  return screen.getByRole<HTMLSelectElement>('combobox', { name: 'Theme' });
};

afterEach(() => {
  cleanup();
});

describe('THEMES', () => {
  it.each([
    {
      labels: ['Light', 'Dark', 'Sand', 'Dusk', 'Device'],
      language: 'en',
    },
    {
      labels: ['Claro', 'Oscuro', 'Arena', 'Crepúsculo', 'Dispositivo'],
      language: 'es',
    },
  ])('are offered in $language, starting on light', ({ labels, language }) => {
    const { options, value } = renderPicker(language);

    expect([...options].map(({ text }) => text)).toEqual(labels);
    expect([...options].map((option) => option.value)).toEqual([
      'light',
      'dark',
      'sand',
      'dusk',
      'system',
    ]);
    expect(value).toBe('light');
  });

  it('start on the built-in light one, and follow the device with it and the dark one', () => {
    expect(THEMES).toMatchObject({
      defaultKey: 'light',
      system: { dark: 'dark', light: 'light' },
    });
  });
});
