import type { CompiledStyles } from '@stylexjs/stylex';

import { describe, expect, it } from 'vite-plus/test';

import { toInheritingTheme } from './toInheritingTheme.util';

const toTheme = (theme: Record<string, unknown>) => theme as CompiledStyles;

describe('toInheritingTheme', () => {
  it("drops the token group's class and keeps the theme's own", () => {
    expect(
      toInheritingTheme(toTheme({ $$css: true, group: 'brand group dark' })),
    ).toEqual({ $$css: true, group: 'brand dark' });
  });

  it('treats every theme of a list the same way', () => {
    expect(
      toInheritingTheme([
        toTheme({ colors: 'brand colors' }),
        toTheme({ fonts: 'serif fonts' }),
      ]),
    ).toEqual([{ colors: 'brand' }, { fonts: 'serif' }]);
  });
});
