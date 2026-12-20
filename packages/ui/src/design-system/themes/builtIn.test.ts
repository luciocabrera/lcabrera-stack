import { describe, expect, it } from 'vite-plus/test';

import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';

const THEMES_PATH = './builtIn.stylex.ts';

const sources = import.meta.glob<string>('./builtIn.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const code = await compileStylexCode({
  path: 'design-system/themes/builtIn.stylex.ts',
  source: sources[THEMES_PATH] ?? '',
});

const readDeclarations = (rule: string) => {
  const end = rule.indexOf('}');

  return rule.slice(rule.lastIndexOf('{', end) + 1, end);
};

const RULES = code
  .split('ltr: "')
  .slice(1)
  .map((rule) => ({
    declarations: readDeclarations(rule),
    isDarkDevice: rule.startsWith('@media (prefers-color-scheme: dark){'),
  }));

describe('systemTheme', () => {
  it('is the light theme, with the dark one on a dark device', () => {
    const [light, dark, systemLight, systemDark] = RULES;

    expect(RULES.map(({ isDarkDevice }) => isDarkDevice)).toEqual([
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
