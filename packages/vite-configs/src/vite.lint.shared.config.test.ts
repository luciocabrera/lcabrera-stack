import { describe, expect, it } from 'vite-plus/test';

import { createToolingScriptFileConfig } from './eslint.rules.shared.mjs';
import { createLintConfig } from './vite.lint.shared.config.ts';

describe('createLintConfig', () => {
  const config = createLintConfig();

  it('fails the run on a warning and on a disable directive that silences nothing', () => {
    expect(config.options).toMatchObject({
      denyWarnings: true,
      reportUnusedDisableDirectives: 'error',
      respectEslintDisableDirectives: false,
    });
  });

  it.each([
    'promise/always-return',
    'react/exhaustive-effect-dependencies',
    'react/no-unstable-nested-components',
    'unicorn/no-null',
  ])('enables %s at error', (rule) => {
    expect(config.rules?.[rule]).toBe('error');
  });

  it('turns unicorn/no-null off for the ESLint factories’ tooling scripts, StyleX files, tests and the caller’s script patterns', () => {
    const { overrides } = createLintConfig({
      toolingScriptPatterns: ['tools/**/*.mjs'],
    });

    expect(
      overrides?.find(
        (override) => override.rules?.['unicorn/no-null'] === 'off',
      )?.files,
    ).toEqual([
      ...createToolingScriptFileConfig().files,
      '**/*.stylex.ts',
      '**/*.test.*',
      '**/*.spec.*',
      'tools/**/*.mjs',
    ]);
  });
});
