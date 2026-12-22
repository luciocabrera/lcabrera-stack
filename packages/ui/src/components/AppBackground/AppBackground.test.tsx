// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  ThemeOverrides,
  ThemePreference,
  ThemeStyles,
} from '#ui/types/theme.types';

import { ThemeProvider } from '#ui/contexts/ThemeContext';
import {
  darkTheme,
  lightTheme,
  systemTheme,
} from '#ui/design-system/tokens/colors.stylex';

import { AppBackground } from './AppBackground.component';
import {
  brandColors,
  brandTypography,
  deviceColors,
} from './AppBackground.fixtures.stylex';
import { colorSchemes } from './AppBackground.stylex';

vi.unmock('#ui/hooks/useTheme.hook');

type RenderBackgroundArgs = {
  readonly defaultTheme: ThemePreference;
  readonly themeOverrides?: ThemeOverrides;
};

const classesOf = (theme: ThemeStyles) =>
  (stylex.props(theme).className ?? '').split(' ').filter(Boolean);

const renderBackground = ({
  defaultTheme,
  themeOverrides,
}: RenderBackgroundArgs) => {
  render(
    <ThemeProvider defaultTheme={defaultTheme} themeOverrides={themeOverrides}>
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
  it('renders without a ThemeProvider and leaves the inherited theme alone', () => {
    render(
      <AppBackground>
        <p>Content</p>
      </AppBackground>,
    );

    const base = [
      ...(screen.getByText('Content').parentElement?.parentElement
        ?.parentElement?.classList ?? []),
    ];
    const builtInClasses = new Set(
      [darkTheme, lightTheme, systemTheme].flatMap((theme) => classesOf(theme)),
    );

    expect(base.length).toBeGreaterThan(0);
    expect(base.filter((name) => builtInClasses.has(name))).toEqual([]);
  });

  it.each([
    { defaultTheme: 'dark', theme: darkTheme },
    { defaultTheme: 'light', theme: lightTheme },
    { defaultTheme: 'system', theme: systemTheme },
  ] as const)(
    'applies the built-in $defaultTheme theme and its colour scheme',
    ({ defaultTheme, theme }) => {
      const { base } = renderBackground({ defaultTheme });

      expect(base).toEqual(expect.arrayContaining(classesOf(theme)));
      expect(base).toContain(
        stylex.props(colorSchemes[defaultTheme]).className,
      );
    },
  );

  it.each(['dark', 'light', 'system'] as const)(
    'takes one app theme on the app own variables for every preference, here %s',
    (defaultTheme) => {
      const { surface } = renderBackground({
        defaultTheme,
        themeOverrides: {
          dark: deviceColors,
          light: deviceColors,
          system: deviceColors,
        },
      });

      const [deviceClass, colorsGroupClass] = classesOf(deviceColors);

      expect(surface).toContain(deviceClass);
      expect(surface).not.toContain(colorsGroupClass);
    },
  );

  it('layers the app theme inside the built-in one without resetting the other tokens', () => {
    const { base, surface } = renderBackground({
      defaultTheme: 'dark',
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
      defaultTheme: 'dark',
      themeOverrides: { light: brandColors },
    });
    const [brandClass] = classesOf(brandColors);

    expect(base).toEqual(expect.arrayContaining(classesOf(darkTheme)));
    expect(surface).not.toContain(brandClass);
  });
});
