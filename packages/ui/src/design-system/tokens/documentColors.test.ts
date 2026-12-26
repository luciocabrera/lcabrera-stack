import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { readThemeTokens } from '#ui/utils/tests/readThemeTokens.util';

const SOURCES = import.meta.glob<string>('./colors.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const code = await compileStylexCode({
  path: 'design-system/tokens/colors.stylex.ts',
  source: SOURCES['./colors.stylex.ts'] ?? '',
});

const RULES = code
  .split('ltr: "')
  .slice(1)
  .map((rule) => rule.slice(0, rule.indexOf('"')));

const THEME_RULES = RULES.filter((rule) => rule.includes(':root'));

const DOCUMENT_RULES = RULES.filter((rule) => !rule.includes(':root'));

const TOKEN_NAMES = new Set(
  Object.values(colors).map((token) => token.slice(4, -1)),
);

const LIGHT_VALUES = new Map(
  readThemeTokens('light').map(({ name, value }) => [name, value]),
);

const DIFFERING = readThemeTokens('dark').filter(
  ({ name, value }) => LIGHT_VALUES.get(name) !== value,
);

describe('documentColors', () => {
  it('declares both values of every token that differs by theme, each in a class of its own', () => {
    const declared = DOCUMENT_RULES.map(
      (rule) => /^\.\w+\{(?<name>--\w+):[^;{}]+\}$/u.exec(rule)?.groups?.name,
    );

    expect(DIFFERING.length).toBeGreaterThan(0);
    expect(DOCUMENT_RULES).toHaveLength(DIFFERING.length * 2);
    expect(new Set(declared).size).toBe(DIFFERING.length);
    expect(declared.filter((name = '') => !TOKEN_NAMES.has(name))).toEqual([]);
  });

  it('is outranked by a theme on the same element, whose rule names the same tokens and also matches :root', () => {
    const themes = THEME_RULES.slice(2).map((rule) =>
      rule.replace('@media (prefers-color-scheme: dark){', ''),
    );
    const named = DOCUMENT_RULES.map((rule) =>
      rule.slice(rule.indexOf('{') + 1, rule.indexOf(':') + 1),
    );

    expect(named.length).toBeGreaterThan(0);
    expect(themes.length).toBeGreaterThan(0);
    expect(
      themes.filter(
        (rule) =>
          !/^(?<name>\.\w+), \k<name>:root\{/u.test(rule) ||
          named.some((declaration) => !rule.includes(declaration)),
      ),
    ).toEqual([]);
  });
});
