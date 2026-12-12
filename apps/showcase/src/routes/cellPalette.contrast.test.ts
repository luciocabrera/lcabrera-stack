/**
 * Holds each `CELL_PALETTE` exported from a `*.constants` module under
 * `routes/` to WCAG AA body-text contrast, in both themes. A palette declared
 * anywhere else, or under another name, is not found.
 */

import type { TableCellPalette } from '@lcabrera/ui/components/Table/Table.types';

import { describe, expect, it } from 'vite-plus/test';

const WCAG_AA_BODY_TEXT = 4.5;

const MODULES = import.meta.glob<{ readonly CELL_PALETTE?: TableCellPalette }>(
  './**/*.constants.{ts,tsx}',
  { eager: true },
);

const OKLCH = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/u;

const readOklch = (value: string) => {
  const match = OKLCH.exec(value);

  if (match === null) {
    throw new Error(`Expected an opaque oklch() colour, got "${value}"`);
  }

  const [, lightness = '', percent, chroma = '', hue = ''] = match;

  return {
    chroma: Number(chroma),
    hue: Number(hue),
    lightness: Number(lightness) / (percent === '%' ? 100 : 1),
  };
};

const clampChannel = (channel: number) => Math.min(1, Math.max(0, channel));

const getRelativeLuminance = (value: string) => {
  const { chroma, hue, lightness } = readOklch(value);
  const radians = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const red = clampChannel(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
  );
  const green = clampChannel(
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
  );
  const blue = clampChannel(
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

type ContrastArgs = {
  readonly background: string;
  readonly foreground: string;
};

const getContrast = ({ background, foreground }: ContrastArgs) => {
  const [lighter = 0, darker = 0] = [
    getRelativeLuminance(foreground),
    getRelativeLuminance(background),
  ].toSorted((left, right) => right - left);

  return (lighter + 0.05) / (darker + 0.05);
};

const PAIRS = Object.entries(MODULES).flatMap(([path, module]) =>
  Object.entries(module.CELL_PALETTE ?? {}).flatMap(([tone, entry]) =>
    (['light', 'dark'] as const).map((theme) => ({
      colors: entry[theme],
      path,
      theme,
      tone,
    })),
  ),
);

describe('route cell palettes', () => {
  it('discovers the palettes the routes declare', () => {
    expect(PAIRS.length).toBeGreaterThan(0);
  });

  it.each(PAIRS)(
    '$path $tone ($theme) meets WCAG AA for body text',
    ({ colors }) => {
      expect(
        getContrast({ background: colors.background, foreground: colors.text }),
      ).toBeGreaterThanOrEqual(WCAG_AA_BODY_TEXT);
    },
  );

  it('measures white on black at the WCAG maximum', () => {
    expect(
      getContrast({
        background: 'oklch(0% 0 0)',
        foreground: 'oklch(100% 0 0)',
      }),
    ).toBeCloseTo(21, 1);
  });

  it('refuses a colour it cannot measure rather than passing it', () => {
    expect(() => getRelativeLuminance('#ffffff')).toThrow(
      'Expected an opaque oklch() colour',
    );
  });
});
