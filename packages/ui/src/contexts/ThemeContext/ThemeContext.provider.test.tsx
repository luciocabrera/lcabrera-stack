// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { use } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { ThemePreference } from '#ui/types/theme.types';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

import type { ThemeProviderProps } from './ThemeContext.types';

import { ThemeContext } from './ThemeContext.context';
import { ThemeProvider } from './ThemeContext.provider';

const ThemeProbe = () => {
  const context = use(ThemeContext);

  if (context === undefined) {
    throw new Error('Expected ThemeProvider to supply a context value');
  }

  const { isDarkMode, isThemeFixed, setTheme, theme, toggleTheme } = context;
  const handleSetDark = () => setTheme('dark');

  return (
    <div>
      <output data-testid='theme'>{theme}</output>
      <output data-testid='dark'>{String(isDarkMode)}</output>
      <output data-testid='fixed'>{String(isThemeFixed)}</output>
      <button onClick={handleSetDark} type='button'>
        set-dark
      </button>
      <button onClick={toggleTheme} type='button'>
        toggle
      </button>
    </div>
  );
};

const pickDarkTheme = ({
  onThemeChange,
}: Pick<ThemeProviderProps, 'onThemeChange'>) => {
  render(
    <ThemeProvider onThemeChange={onThemeChange}>
      <ThemeProbe />
    </ThemeProvider>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'set-dark' }));

  return screen.getByTestId('theme').textContent;
};

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response())),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  cleanup();
});

describe('ThemeProvider', () => {
  it('prefers the loader-provided initialTheme over the defaultTheme', () => {
    render(
      <ThemeProvider defaultTheme='light' initialTheme='dark'>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme').textContent).toBe('dark');
    expect(screen.getByTestId('dark').textContent).toBe('true');
  });

  it('falls back to the defaultTheme when no initialTheme is given', () => {
    render(
      <ThemeProvider defaultTheme='dark'>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme').textContent).toBe('dark');
  });

  it('defaults to light when neither initial nor default theme is provided', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme').textContent).toBe('light');
    expect(screen.getByTestId('dark').textContent).toBe('false');
  });

  it('setTheme updates the theme and persists it through a fetch', () => {
    expect(pickDarkTheme({})).toBe('dark');
    expect(globalThis.fetch).toHaveBeenCalledExactlyOnceWith(
      PERSIST_COOKIE_ACTION,
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('hands a chosen theme to onThemeChange in place of the fetch', () => {
    const onThemeChange = vi.fn<(preference: ThemePreference) => void>();

    expect(pickDarkTheme({ onThemeChange })).toBe('dark');
    expect(onThemeChange).toHaveBeenCalledExactlyOnceWith('dark');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('does not hand a fixed theme to onThemeChange', () => {
    const onThemeChange = vi.fn<(preference: ThemePreference) => void>();

    render(
      <ThemeProvider isThemeFixed onThemeChange={onThemeChange}>
        <ThemeProbe />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'toggle' }));

    expect(onThemeChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('theme').textContent).toBe('light');
  });

  it('toggleTheme flips light to dark and back', () => {
    render(
      <ThemeProvider initialTheme='light'>
        <ThemeProbe />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'toggle' }));
    expect(screen.getByTestId('theme').textContent).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'toggle' }));
    expect(screen.getByTestId('theme').textContent).toBe('light');
  });

  it('keeps a fixed theme on the defaultTheme', () => {
    render(
      <ThemeProvider defaultTheme='dark' initialTheme='light' isThemeFixed>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('fixed').textContent).toBe('true');
    expect(screen.getByTestId('theme').textContent).toBe('dark');
  });

  it('neither changes nor saves a fixed theme', () => {
    render(
      <ThemeProvider isThemeFixed>
        <ThemeProbe />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'set-dark' }));

    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(screen.getByTestId('theme').textContent).toBe('light');
  });

  it('lets a reader pick the theme by default', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('fixed').textContent).toBe('false');
  });
});
