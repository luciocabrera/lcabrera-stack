/**
 * Stands in for the device's colour scheme, which jsdom does not have, and lets a test change it.
 * Undo it with `vi.unstubAllGlobals`.
 */

import { vi } from 'vite-plus/test';

import type { ThemeMode } from '#ui/types/theme.types';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export const stubDeviceColorScheme = (initialScheme: ThemeMode) => {
  const darkQuery = Object.assign(new EventTarget(), {
    matches: initialScheme === 'dark',
  });
  const matchMedia = vi.fn((query: string) =>
    query === DARK_QUERY ? darkQuery : new EventTarget(),
  );

  vi.stubGlobal('matchMedia', matchMedia);

  const changeTo = (scheme: ThemeMode) => {
    darkQuery.matches = scheme === 'dark';
    darkQuery.dispatchEvent(new Event('change'));
  };

  return { changeTo, darkQuery, matchMedia };
};
