// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vite-plus/test';

vi.unmock('#ui/hooks/useTheme.hook');

import type { ThemePreference } from '#ui/types/theme.types';

import { LanguageContext } from '#ui/contexts/LanguageContext';
import { NamedThemeProvider, ThemeProvider } from '#ui/contexts/ThemeContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';
import { setUpThemePickTests } from '#ui/utils/tests/setUpThemePickTests.util';

import type { ThemePickerProps } from './ThemePicker.types';

import { ThemePicker } from './ThemePicker.component';
import { THEME_ICONS } from './ThemePicker.constants';

const overrideStyles = stylex.create({
  wide: { width: '12rem' },
});

type RenderArgs = ThemePickerProps & {
  readonly savedKey?: string;
};

const renderPicker = ({ savedKey, ...props }: RenderArgs = {}) =>
  render(
    <NamedThemeProvider savedKey={savedKey} themes={NAMED_THEMES}>
      <ThemePicker {...props} />
    </NamedThemeProvider>,
  );

const getPicker = (name: string) =>
  screen.getByRole<HTMLSelectElement>('combobox', { name });

const readLabels = (picker: HTMLSelectElement) =>
  [...picker.options].map(({ text }) => text);

setUpThemePickTests();

describe('ThemePicker', () => {
  it('lists every theme in English, with the chosen one selected, on its own', () => {
    renderPicker({ savedKey: 'forest' });

    const picker = getPicker('Theme');

    expect(readLabels(picker)).toEqual(['Paper', 'Ink', 'Forest', 'Device']);
    expect(picker.value).toBe('forest');
  });

  it('takes its name and its labels from the texts and the language of the app', () => {
    render(
      <NamedThemeProvider themes={NAMED_THEMES}>
        <LanguageContext value={{ language: 'es' }}>
          <TranslationsProvider
            translations={{ navigation: { theme: 'Tema' } }}
          >
            <ThemePicker />
          </TranslationsProvider>
        </LanguageContext>
      </NamedThemeProvider>,
    );

    expect(readLabels(getPicker('Tema'))).toEqual([
      'Papel',
      'Ink',
      'Bosque',
      'Dispositivo',
    ]);
  });

  it('takes its name and its language as props', () => {
    renderPicker({ label: 'Color del sitio', language: 'es' });

    expect(readLabels(getPicker('Color del sitio'))).toContain('Bosque');
  });

  it('chooses the picked theme', () => {
    renderPicker();

    fireEvent.change(getPicker('Theme'), { target: { value: 'ink' } });

    expect(getPicker('Theme').value).toBe('ink');
  });

  it.each(['paper', 'ink', 'system'])(
    'draws the icon of %s, out of reach of a screen reader, and keeps its name',
    (savedKey) => {
      const { container } = renderPicker({ isIconOnly: true, savedKey });
      const preference = { ink: 'dark', paper: 'light', system: 'system' }[
        savedKey
      ] as ThemePreference;

      expect(getPicker('Theme').value).toBe(savedKey);
      const drawn = container.querySelector(':scope span[aria-hidden] > svg');

      expect(drawn?.outerHTML).toBe(
        renderToStaticMarkup(THEME_ICONS[preference]),
      );
    },
  );

  it('draws the icon an app gave to a theme, also to the one of the device', () => {
    const themes = {
      ...NAMED_THEMES,
      options: NAMED_THEMES.options.map((option) => ({
        ...option,
        icon: option.key === 'forest' ? 'tree' : undefined,
      })),
      system: { dark: 'ink', icon: 'phone', label: 'Device', light: 'paper' },
    };

    render(
      <NamedThemeProvider savedKey='forest' themes={themes}>
        <ThemePicker isIconOnly />
      </NamedThemeProvider>,
    );

    expect(screen.getByText('tree').getAttribute('aria-hidden')).toBe('true');

    fireEvent.change(getPicker('Theme'), { target: { value: 'system' } });
    expect(screen.getByText('phone')).toBeTruthy();

    fireEvent.change(getPicker('Theme'), { target: { value: 'ink' } });
    expect(screen.queryByText('phone')).toBeNull();
  });

  it('draws the built-in icon when an app turns its own off with a condition', () => {
    const themes = {
      ...NAMED_THEMES,
      options: NAMED_THEMES.options.map((option) => ({
        ...option,
        icon: false,
      })),
    };
    const { container } = render(
      <NamedThemeProvider savedKey='ink' themes={themes}>
        <ThemePicker isIconOnly />
      </NamedThemeProvider>,
    );

    expect(
      container.querySelector(':scope span[aria-hidden] > svg')?.outerHTML,
    ).toBe(renderToStaticMarkup(THEME_ICONS.dark));
  });

  it('takes a size and styles, and draws no icon by default', () => {
    const { container } = renderPicker({
      customStylex: overrideStyles.wide,
      size: 'mini',
    });
    const picker = getPicker('Theme');

    expect(container.querySelector('[aria-hidden]')).toBeNull();
    expect(
      hasStylexStyle({ element: picker, style: overrideStyles.wide }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: picker, style: controlSizeVariants.mini }),
    ).toBe(true);
  });

  it('renders nothing in an app without named themes', () => {
    const { container } = render(
      <ThemeProvider>
        <ThemePicker />
      </ThemeProvider>,
    );

    expect(container.childElementCount).toBe(0);
  });
});
