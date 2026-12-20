import { describe, expect, it } from 'vite-plus/test';

import { isColorFunction } from './isColorFunction.util';

describe('isColorFunction', () => {
  it.each([
    'lab(100 0 0)',
    'lab(9.51012% -.812642 -2.82544)',
    'lab(12 34.23 -54.75 / 0.76)',
    'oklch(48% 0.05 266)',
    'oklch(100% 0 0 / 9%)',
  ])('accepts %s', (value) => {
    expect(isColorFunction(value)).toBe(true);
  });

  it.each([
    'oklch(from brandPrimary l+0.10 c+0.05)',
    'oklch(from error l-0.07 c+0.02 h)',
    'oklch(48% 0.05)',
    'oklch(48% 0.05 266 0.5)',
    'oklch(48% 0.05 266 / )',
    'oklch(48% 0.05 266 / 0.5 / 0.5)',
    '-oklch(48% 0.05 266)',
    'oklch(48% 0.05 266)80',
    'x oklch(48% 0.05 266)',
    'rgb(0 0 0)',
    '#ffffff',
    '',
  ])('refuses %s', (value) => {
    expect(isColorFunction(value)).toBe(false);
  });
});
