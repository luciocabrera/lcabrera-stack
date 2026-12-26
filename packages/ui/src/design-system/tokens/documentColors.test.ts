import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { readThemeTokens } from '#ui/utils/tests/readThemeTokens.util';

const SOURCES = import.meta.glob<string>('./documentColors.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const source = SOURCES['./documentColors.stylex.ts'] ?? '';

const code = await compileStylexCode({
  path: 'design-system/tokens/documentColors.stylex.ts',
  source,
});

const RULES = code
  .split('ltr: "')
  .slice(1)
  .map((rule) => rule.slice(0, rule.indexOf('"')));

const FIXTURES = import.meta.glob<string>(
  '/src/components/AppBackground/AppBackground.fixtures.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const themeCode = await compileStylexCode({
  path: 'components/AppBackground/AppBackground.fixtures.stylex.ts',
  source: Object.values(FIXTURES)[0] ?? '',
});

const THEME_SELECTORS = themeCode
  .split('ltr: "')
  .slice(1)
  .map((rule) => rule.slice(0, rule.indexOf('{')));

const LINES = source
  .replaceAll(/:\s*\n\s*/gu, ': ')
  .split('\n')
  .map((line) => line.trim());

const LIGHT_START = LINES.indexOf('light: {');

const DARK_START = LINES.indexOf('dark: {');

const readTable = (lines: readonly string[]) =>
  lines
    .filter((line) => line.startsWith('[colors.'))
    .map((line) => {
      const [name = '', value = ''] = line
        .slice('[colors.'.length)
        .split(/\]:\s*/u, 2);

      return { name, value: value.replaceAll(/^'|',$/gu, '') };
    });

const LIGHT_TOKENS = readThemeTokens('light');

const isSameInBoth = ({ name, value }: (typeof LIGHT_TOKENS)[number]) =>
  LIGHT_TOKENS.some((token) => token.name === name && token.value === value);

const DIFFERING = new Set(
  readThemeTokens('dark')
    .filter((token) => !isSameInBoth(token))
    .map(({ name }) => name),
);

describe('documentColors', () => {
  it.each([
    { lines: LINES.slice(DARK_START, LIGHT_START), theme: 'dark' },
    { lines: LINES.slice(LIGHT_START), theme: 'light' },
  ] as const)(
    'holds the built-in $theme value of every token that differs by theme',
    ({ lines, theme }) => {
      expect(DIFFERING.size).toBeGreaterThan(0);
      expect(readTable(lines)).toEqual(
        readThemeTokens(theme).filter(({ name }) => DIFFERING.has(name)),
      );
    },
  );

  it('compiles to one class per declaration, which any theme class on html outranks', () => {
    const tokenNames = new Set(
      Object.values(colors).map((token) => token.slice(4, -1)),
    );

    expect(RULES).toHaveLength(DIFFERING.size * 2);
    expect(
      RULES.filter((rule) => {
        const [, name = ''] = /^\.\w+\{(--\w+):[^;{}]+\}$/u.exec(rule) ?? [];

        return !tokenNames.has(name);
      }),
    ).toEqual([]);
    expect(THEME_SELECTORS.length).toBeGreaterThan(0);
    expect(
      THEME_SELECTORS.filter(
        (selector) => !/^(?<name>\.\w+), \k<name>:root$/u.test(selector),
      ),
    ).toEqual([]);
  });
});
