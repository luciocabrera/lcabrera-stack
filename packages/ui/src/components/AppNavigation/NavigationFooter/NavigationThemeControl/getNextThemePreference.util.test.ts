import { describe, expect, it } from 'vite-plus/test';

import { getNextThemePreference } from './getNextThemePreference.util';

describe('getNextThemePreference', () => {
  it.each([
    { next: 'light', preference: 'system' },
    { next: 'dark', preference: 'light' },
    { next: 'system', preference: 'dark' },
  ] as const)(
    'goes from $preference to $next when system is offered, whatever the device shows',
    ({ next, preference }) => {
      for (const isDarkMode of [true, false]) {
        expect(
          getNextThemePreference({
            isDarkMode,
            isSystemThemeOffered: true,
            preference,
          }),
        ).toBe(next);
      }
    },
  );

  it.each([
    { isDarkMode: true, next: 'light', preference: 'dark' },
    { isDarkMode: false, next: 'dark', preference: 'light' },
    { isDarkMode: true, next: 'light', preference: 'system' },
    { isDarkMode: false, next: 'dark', preference: 'system' },
  ] as const)(
    'flips the mode on screen when system is not offered: $preference, dark $isDarkMode',
    ({ isDarkMode, next, preference }) => {
      expect(getNextThemePreference({ isDarkMode, preference })).toBe(next);
    },
  );
});
