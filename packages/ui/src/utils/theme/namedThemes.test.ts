import { describe, expect, it, vi } from 'vite-plus/test';

import type { AppThemes, ThemeLabel } from '#ui/types/theme.types';

import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';

import { findThemeChoice } from './findThemeChoice.util';
import { findThemeKeyForPreference } from './findThemeKeyForPreference.util';
import { getThemeKeyFromCookie } from './getThemeKeyFromCookie.util';
import { getThemeLabel } from './getThemeLabel.util';
import { isThemePreference } from './isThemePreference.util';
import { listThemeChoices } from './listThemeChoices.util';
import { pickedThemeStore } from './pickedTheme.store';

const WITHOUT_SYSTEM: AppThemes = {
  defaultKey: 'ink',
  options: NAMED_THEMES.options,
};

const keyOf = (args: Parameters<typeof findThemeChoice>[0]) => {
  const { key } = findThemeChoice(args);

  return key;
};

describe('listThemeChoices', () => {
  it('lists every option in order, then the one that follows the device', () => {
    const [paper, ink, forest] = NAMED_THEMES.options;

    expect(listThemeChoices(NAMED_THEMES)).toEqual([
      { key: 'paper', label: paper?.label, preference: 'light' },
      {
        key: 'ink',
        label: 'Ink',
        preference: 'dark',
        styles: ink?.styles,
      },
      {
        key: 'forest',
        label: forest?.label,
        preference: 'dark',
        styles: forest?.styles,
      },
      {
        key: 'system',
        label: NAMED_THEMES.system?.label,
        preference: 'system',
        styles: NAMED_THEMES.system?.styles,
      },
    ]);
  });

  it.each([
    { expected: ['ink', 'system'], system: NAMED_THEMES.system },
    { expected: ['ink'], system: undefined },
  ])(
    'ignores an option with the key of the device choice, and lists $expected',
    ({ expected, system }) => {
      const choices = listThemeChoices({
        defaultKey: 'ink',
        options: [
          { colorScheme: 'dark', key: 'system', label: 'Mine' },
          { colorScheme: 'dark', key: 'ink', label: 'Ink' },
        ],
        system,
      });

      expect(choices.map(({ key }) => key)).toEqual(expected);
      expect(choices.map(({ label }) => label)).not.toContain('Mine');
    },
  );

  it('leaves the device choice out when the app has none', () => {
    expect(listThemeChoices(WITHOUT_SYSTEM).map(({ key }) => key)).toEqual([
      'paper',
      'ink',
      'forest',
    ]);
  });
});

describe('findThemeChoice', () => {
  it.each([
    { expected: 'forest', keys: ['forest', 'ink'], kind: 'the first key' },
    {
      expected: 'ink',
      keys: [undefined, 'removed', 'ink'],
      kind: 'the first registered key',
    },
    { expected: 'system', keys: ['system'], kind: 'the device' },
    { expected: 'paper', keys: ['removed'], kind: 'the default' },
    { expected: 'paper', keys: [], kind: 'the default' },
  ])('takes $kind from $keys', ({ expected, keys }) => {
    expect(keyOf({ keys, themes: NAMED_THEMES })).toBe(expected);
  });

  it('takes the first option when the default is not registered either', () => {
    expect(
      keyOf({
        keys: ['system'],
        themes: { ...WITHOUT_SYSTEM, defaultKey: 'removed' },
      }),
    ).toBe('paper');
  });

  it('stays on the built-in light theme when there is no option at all', () => {
    expect(
      findThemeChoice({
        keys: [],
        themes: { defaultKey: 'paper', options: [] },
      }),
    ).toEqual({ key: 'paper', label: 'paper', preference: 'light' });
  });
});

describe('findThemeKeyForPreference', () => {
  it.each([
    { expected: 'paper', preference: 'light', themes: NAMED_THEMES },
    { expected: 'forest', preference: 'dark', themes: NAMED_THEMES },
    { expected: 'system', preference: 'system', themes: NAMED_THEMES },
    { expected: 'paper', preference: 'light', themes: WITHOUT_SYSTEM },
    { expected: 'ink', preference: 'dark', themes: WITHOUT_SYSTEM },
    { expected: undefined, preference: 'system', themes: WITHOUT_SYSTEM },
    {
      expected: undefined,
      preference: 'dark',
      themes: { defaultKey: 'paper', options: [] },
    },
    {
      expected: 'ink',
      preference: 'dark',
      themes: {
        defaultKey: 'ink',
        options: [
          { colorScheme: 'dark', key: 'system', label: 'Mine' },
          { colorScheme: 'dark', key: 'ink', label: 'Ink' },
        ],
      },
    },
  ] as const)(
    'gives $expected for $preference',
    ({ expected, preference, themes }) => {
      expect(findThemeKeyForPreference({ preference, themes })).toBe(expected);
    },
  );
});

describe('getThemeKeyFromCookie', () => {
  it.each([
    { cookieHeader: 'my-app-theme=forest', expected: 'forest' },
    { cookieHeader: 'my-app-theme=system', expected: 'system' },
    { cookieHeader: 'my-app-theme=dark', expected: undefined },
    { cookieHeader: 'theme=forest', expected: undefined },
    { cookieHeader: 'other=1', expected: undefined },
  ])('gives $expected for $cookieHeader', ({ cookieHeader, expected }) => {
    expect(
      getThemeKeyFromCookie({
        appId: 'my-app',
        cookieHeader,
        themes: NAMED_THEMES,
      }),
    ).toBe(expected);
  });

  it('reads a key the cookie had to encode', () => {
    expect(
      getThemeKeyFromCookie({
        cookieHeader: `theme=${encodeURIComponent('tinta; añil')}`,
        themes: {
          defaultKey: 'paper',
          options: [
            { colorScheme: 'dark', key: 'tinta; añil', label: 'Tinta' },
          ],
        },
      }),
    ).toBe('tinta; añil');
  });
});

type LabelCase = {
  readonly expected: string;
  readonly label: ThemeLabel;
  readonly language: string;
};

const LABEL_CASES: readonly LabelCase[] = [
  { expected: 'Ink', label: 'Ink', language: 'es' },
  { expected: 'Bosque', label: { en: 'Forest', es: 'Bosque' }, language: 'es' },
  {
    expected: 'Mata',
    label: { pt: 'Floresta', 'pt-BR': 'Mata' },
    language: 'pt-BR',
  },
  {
    expected: 'Bosque',
    label: { en: 'Forest', es: 'Bosque' },
    language: 'es-MX',
  },
  {
    expected: 'Forest',
    label: { en: 'Forest', es: 'Bosque' },
    language: 'nl',
  },
  { expected: 'Bosque', label: { es: 'Bosque' }, language: 'nl' },
  { expected: '', label: {}, language: 'nl' },
];

describe('getThemeLabel', () => {
  it.each(LABEL_CASES)(
    'reads "$expected" from $label for $language',
    ({ expected, label, language }) => {
      expect(getThemeLabel({ label, language })).toBe(expected);
    },
  );
});

describe('isThemePreference', () => {
  it.each(['dark', 'light', 'system'])('takes %s', (value) => {
    expect(isThemePreference(value)).toBe(true);
  });

  it.each(['forest', '', undefined])('refuses %s', (value) => {
    expect(isThemePreference(value)).toBe(false);
  });
});

describe('pickedThemeStore', () => {
  it('tells its listeners about a pick until they stop listening', () => {
    const listener = vi.fn();
    const unsubscribe = pickedThemeStore.subscribe(listener);

    pickedThemeStore.set('ink');

    expect(pickedThemeStore.get()).toBe('ink');
    expect(listener).toHaveBeenCalledOnce();

    unsubscribe();
    pickedThemeStore.set('forest');

    expect(pickedThemeStore.get()).toBe('forest');
    expect(listener).toHaveBeenCalledOnce();
  });

  it('forgets the pick and says so when it is cleared', () => {
    const listener = vi.fn();

    pickedThemeStore.set('ink');

    const unsubscribe = pickedThemeStore.subscribe(listener);

    pickedThemeStore.clear();
    unsubscribe();

    expect(pickedThemeStore.get()).toBeUndefined();
    expect(listener).toHaveBeenCalledOnce();
  });

  it('gives the server no pick', () => {
    pickedThemeStore.set('ink');

    expect(pickedThemeStore.getServerSnapshot()).toBeUndefined();
  });
});
