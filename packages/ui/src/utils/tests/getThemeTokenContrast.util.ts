/**
 * Computes the WCAG contrast ratio between two colour tokens as a theme assigns them.
 * The background is composited over the surface and the foreground over that result, in sRGB, the way a browser paints them.
 * A translucent surface is first composited over `backgroundPrimary`, the page under every surface, which must itself be opaque.
 * A list of surfaces is composited in order, the lowest first.
 * `overrides` holds the values an application's theme sets by token name; the rest come from the built-in theme.
 */

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { getLuminance } from '#ui/utils/contrast/getLuminance.util';

import type { Rgb, ThemeName } from './tests.types';

import { compositeOverSurface } from './compositeOverSurface.util';
import { getColorTokenName } from './getColorTokenName.util';
import { readColor } from './readColor.util';
import { readThemeValue } from './readThemeValue.util';

type ThemeTokenContrastArgs = {
  readonly background: string;
  readonly foreground: string;
  readonly overrides?: Readonly<Record<string, string>>;
  readonly surface?: readonly string[] | string;
  readonly theme: ThemeName;
};

export const getThemeTokenContrast = ({
  background,
  foreground,
  overrides = {},
  surface = colors.backgroundPrimary,
  theme,
}: ThemeTokenContrastArgs) => {
  const readToken = (token: string) => {
    const name = getColorTokenName(token);

    return readColor(overrides[name] ?? readThemeValue({ name, theme }));
  };
  const page = readToken(colors.backgroundPrimary);

  if (page.alpha !== 1) {
    throw new Error(`The ${theme} theme's backgroundPrimary is translucent`);
  }

  const backdrop = [surface, background]
    .flat()
    .reduce<Rgb>(
      (below, token) =>
        compositeOverSurface({ color: readToken(token), surface: below }),
      page.rgb,
    );
  const painted = compositeOverSurface({
    color: readToken(foreground),
    surface: backdrop,
  });
  const [lighter = 0, darker = 0] = [
    getLuminance(painted),
    getLuminance(backdrop),
  ].toSorted((left, right) => right - left);

  return (lighter + 0.05) / (darker + 0.05);
};
