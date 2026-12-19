import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext/TranslationsContext.constants';

import {
  NAVIGATION_COLLAPSED_PREFERENCE_OPTIONS,
  NAVIGATION_SIZE_PREFERENCE_OPTIONS,
} from './globalSettings.constants';

const { navigationSizeOptions, navigationStartOptions } = DEFAULT_TRANSLATIONS;

describe('navigation preference options', () => {
  it.each([
    {
      name: 'size',
      options: NAVIGATION_SIZE_PREFERENCE_OPTIONS,
      texts: navigationSizeOptions,
    },
    {
      name: 'start',
      options: NAVIGATION_COLLAPSED_PREFERENCE_OPTIONS,
      texts: navigationStartOptions,
    },
  ])('offers each $name the settings have a text for', ({ options, texts }) => {
    expect(new Set<string>(options.map(({ value }) => value))).toEqual(
      new Set(Object.keys(texts)),
    );
  });
});
