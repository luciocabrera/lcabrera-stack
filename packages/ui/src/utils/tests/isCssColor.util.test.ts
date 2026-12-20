import { describe, expect, it } from 'vite-plus/test';

import { isCssColor } from './isCssColor.util';

describe('isCssColor', () => {
  it.each([
    '#ffffff',
    '#1211119e',
    '#FFFFFF00',
    'lab(100 0 0)',
    'oklch(100% 0 0 / 9%)',
  ])('accepts %s', (value) => {
    expect(isCssColor(value)).toBe(true);
  });

  it.each([
    '#fff',
    '#ffff',
    '#ffffff0',
    '#gggggg',
    'x#ffffff',
    'oklch(from error l-0.07 c+0.02 h)',
    'var(--brand-primary-text-active)',
    'brandPrimary',
    '',
  ])('refuses %s', (value) => {
    expect(isCssColor(value)).toBe(false);
  });
});
