import { describe, expect, it } from 'vite-plus/test';

import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';

import { colors } from './colors.stylex';

const THEMES_PATH = './colors.stylex.ts';

const sources = import.meta.glob<string>('./colors.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const code = await compileStylexCode({
  path: 'design-system/tokens/colors.stylex.ts',
  source: sources[THEMES_PATH] ?? '',
});

const readDeclarations = (rule: string) => {
  const end = rule.indexOf('}');

  return rule.slice(rule.lastIndexOf('{', end) + 1, end);
};

const RULES = code
  .split('ltr: "')
  .slice(1)
  .filter((rule) => rule.slice(0, rule.indexOf('"')).includes(':root'))
  .map((rule) => ({
    declarations: readDeclarations(rule),
    isDarkDevice: rule.startsWith('@media (prefers-color-scheme: dark){'),
  }));

const TOKEN_COUNT = Object.keys(colors).filter(
  (name) => name !== '__varGroupHash__',
).length;

const toDeclarationList = (declarations = '') =>
  declarations
    .split(';')
    .filter(Boolean)
    .toSorted((first, second) => first.localeCompare(second));

describe('colors', () => {
  it('defaults every token to the light value, and to the dark one on a dark device', () => {
    const [defaults, darkDefaults, light, dark] = RULES;

    expect(toDeclarationList(defaults?.declarations)).toHaveLength(TOKEN_COUNT);
    expect(toDeclarationList(defaults?.declarations)).toEqual(
      toDeclarationList(light?.declarations),
    );
    expect(darkDefaults?.isDarkDevice).toBe(true);
    expect(toDeclarationList(darkDefaults?.declarations)).toEqual(
      toDeclarationList(dark?.declarations),
    );
  });
});

describe('systemTheme', () => {
  it('is the light theme, with the dark one on a dark device', () => {
    const [light, dark, systemLight, systemDark] = RULES.slice(2);

    expect(RULES.map(({ isDarkDevice }) => isDarkDevice)).toEqual([
      false,
      true,
      false,
      false,
      false,
      true,
    ]);
    expect(light?.declarations).toContain('lab(12 34.23 -54.75 / 0.76)');
    expect(dark?.declarations).not.toBe(light?.declarations);
    expect(systemLight?.declarations).toBe(light?.declarations);
    expect(systemDark?.declarations).toBe(dark?.declarations);
  });
});
