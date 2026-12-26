// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

vi.unmock('#ui/hooks/useTheme.hook');

import { LanguageContext } from '#ui/contexts/LanguageContext';
import { ThemeProvider } from '#ui/contexts/ThemeContext';
import { NamedThemeProvider } from '#ui/contexts/ThemeContext/NamedThemeContext.provider';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';
import { pickedThemeStore } from '#ui/utils/theme/pickedTheme.store';

import type { ThemePickerProps } from './ThemePicker.types';

import { ThemePicker } from './ThemePicker.component';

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

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response()),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  pickedThemeStore.set('');
});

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

  it.each([
    { icon: '☀️', savedKey: 'paper' },
    { icon: '🌙', savedKey: 'ink' },
    { icon: '🖥️', savedKey: 'system' },
  ])(
    'draws $icon for $savedKey as an icon, and keeps its name',
    ({ icon, savedKey }) => {
      renderPicker({ isIconOnly: true, savedKey });

      expect(getPicker('Theme').value).toBe(savedKey);
      expect(screen.getByText(icon).getAttribute('aria-hidden')).toBe('true');
    },
  );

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
