import { describe, expect, it } from 'vite-plus/test';

import type { StylexModuleSource } from '#ui/utils/tests/tests.types';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';

const TEXT_AFTER_TOKEN = /var\([^()]*\)[\w#.%]/;

const sources = import.meta.glob<string>(
  ['/src/**/*.stylex.ts', '!/src/**/*.fixtures.stylex.ts'],
  { eager: true, import: 'default', query: '?raw' },
);

const MODULES = Object.entries(sources).map(([path, source]) => ({
  path: path.replace('/src/', ''),
  source,
}));

const findJoinedValues = async (module: StylexModuleSource) => {
  const rules = await compileStylexRules([module]);

  return rules
    .filter(({ value }) => TEXT_AFTER_TOKEN.test(value))
    .map(({ property, value }) => `${module.path} ${property}: ${value}`);
};

const toModule = (declaration: string) => ({
  path: 'design-system/tokens/example.stylex.ts',
  source: `import * as stylex from '@stylexjs/stylex';
import { zIndex } from './base.stylex';
import { colors } from './colors.stylex';
export const example = stylex.create({ root: { ${declaration} } });`,
});

describe('a value built from a token', () => {
  it('has no text directly after the token in any style', async () => {
    const joined = await Promise.all(
      MODULES.map((module) => findJoinedValues(module)),
    );

    expect(MODULES.map(({ path }) => path)).toContain(
      'design-system/tokens/commons.stylex.ts',
    );
    expect(joined.flat()).toEqual([]);
  });

  it.each([
    `backgroundColor: \`\${colors.hover}80\``,
    'zIndex: zIndex.sticky + 1',
  ])('is refused as %s', async (declaration) => {
    await expect(findJoinedValues(toModule(declaration))).resolves.toHaveLength(
      1,
    );
  });

  it.each([
    `backgroundColor: \`color-mix(in srgb, \${colors.hover} 50%, transparent)\``,
    `zIndex: \`calc(\${zIndex.sticky} + 1)\``,
  ])('is accepted as %s', async (declaration) => {
    await expect(findJoinedValues(toModule(declaration))).resolves.toEqual([]);
  });
});
