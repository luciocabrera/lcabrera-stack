/**
 * The hooks a test file needs when it picks a theme: the save reaches no network, and no pick
 * outlives its test, because the store that holds it belongs to the module.
 */

import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vite-plus/test';

import { pickedThemeStore } from '#ui/utils/theme/pickedTheme.store';

export const setUpThemePickTests = () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response())),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    pickedThemeStore.clear();
  });
};
