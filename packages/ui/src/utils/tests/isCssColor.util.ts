/**
 * Whether a value is a literal colour a browser parses: a six- or eight-digit hex, or an `oklch()` or `lab()` colour.
 * It is narrower than CSS on purpose. A theme value that names another token or computes a channel is refused, because jsdom applies no compiled CSS and so cannot show that a browser drops it.
 * The hex lengths are the ones `hexToLinearSrgb` reads, so every colour accepted here can be measured.
 */

import { isColorFunction } from './isColorFunction.util';

const HEX_COLOR = /^#(?:[\da-f]{6}|[\da-f]{8})$/iu;

export const isCssColor = (value: string) =>
  HEX_COLOR.test(value) || isColorFunction(value);
