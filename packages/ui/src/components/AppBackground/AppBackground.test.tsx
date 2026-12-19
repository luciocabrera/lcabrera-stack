// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  ThemeMode,
  ThemeOverrides,
  ThemeStyles,
} from '#ui/types/theme.types';

import { ThemeProvider } from '#ui/contexts/ThemeContext';
import { darkTheme } from '#ui/design-system/themes/dark.stylex';

import { AppBackground } from './AppBackground.component';
import { brandColors, brandTypography } from './AppBackground.fixtures.stylex';

vi.unmock('#ui/hooks/useTheme.hook');

type RenderBackgroundArgs = {
  readonly initialTheme: ThemeMode;
  readonly themeOverrides?: ThemeOverrides;
};

const classesOf = (theme: ThemeStyles) =>
  (stylex.props(theme).className ?? '').split(' ').filter(Boolean);

const renderBackground = ({
  initialTheme,
  themeOverrides,
}: RenderBackgroundArgs) => {
  render(
    <ThemeProvider initialTheme={initialTheme} themeOverrides={themeOverrides}>
      <AppBackground>
        <p>Content</p>
      </AppBackground>
    </ThemeProvider>,
  );

  const surface = screen.getByText('Content').parentElement?.parentElement;
  const base = surface?.parentElement;

  return {
    base: [...(base?.classList ?? [])],
    surface: [...(surface?.classList ?? [])],
  };
};

afterEach(() => {
  cleanup();
});

describe('AppBackground', () => {
  it('applies the built-in theme of the current mode', () => {
    const { base } = renderBackground({ initialTheme: 'dark' });

    expect(base).toEqual(expect.arrayContaining(classesOf(darkTheme)));
  });

  it('layers the app theme inside the built-in one without resetting the other tokens', () => {
    const { base, surface } = renderBackground({
      initialTheme: 'dark',
      themeOverrides: { dark: [brandColors, brandTypography] },
    });
    const [brandClass, colorsGroupClass] = classesOf(brandColors);
    const [typographyClass, typographyGroupClass] = classesOf(brandTypography);

    expect(base).toEqual(expect.arrayContaining(classesOf(darkTheme)));
    expect(surface).toEqual(
      expect.arrayContaining([brandClass, typographyClass]),
    );
    expect(surface).not.toContain(colorsGroupClass);
    expect(surface).not.toContain(typographyGroupClass);
  });

  it('leaves a mode without an app theme on the built-in one', () => {
    const { base, surface } = renderBackground({
      initialTheme: 'dark',
      themeOverrides: { light: brandColors },
    });
    const [brandClass] = classesOf(brandColors);

    expect(base).toEqual(expect.arrayContaining(classesOf(darkTheme)));
    expect(surface).not.toContain(brandClass);
  });
});
