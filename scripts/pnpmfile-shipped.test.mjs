/**
 * Keeps the root install hook identical to the one devkit ships, except for its
 * `require` path. pnpm resolves the hook's requires relative to the hook file,
 * so the root one cannot simply require the shipped one, and this test is what
 * stops the two drifting apart.
 *
 * Usage: vp test run scripts/pnpmfile-shipped.test.mjs (exits non-zero on drift)
 */

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vite-plus/test';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const SHIPPED_ROOT = 'packages/devkit/assets/workspace';

const HELPER = 'scripts/lib/eslint-typescript.cjs';

const require = createRequire(import.meta.url);

const read = (file) => readFileSync(join(REPO_ROOT, file), 'utf8');

const codeOf = (source) =>
  source
    .replace(/^\/\*[\s\S]*?\*\/\s*/, '')
    .replaceAll(/\s+/g, ' ')
    .trim();

describe('the install hook this repository runs', () => {
  it('is the shipped hook, with the require path pointed at the shipped helper', () => {
    const shipped = codeOf(read(`${SHIPPED_ROOT}/.pnpmfile.cjs`));
    const local = codeOf(read('.pnpmfile.cjs')).replace(
      `'./${SHIPPED_ROOT}/${HELPER}'`,
      `'./${HELPER}'`,
    );

    expect(shipped).toContain(`require('./${HELPER}')`);
    expect(local.replaceAll(/\{ (\w+), \}/g, '{ $1 }')).toBe(shipped);
  });

  it('loads the helper devkit ships rather than a copy of it', () => {
    const { hooks } = require(join(REPO_ROOT, '.pnpmfile.cjs'));
    const shippedHelper = require.resolve(
      join(REPO_ROOT, SHIPPED_ROOT, HELPER),
    );

    expect(typeof hooks.readPackage).toBe('function');
    expect(require.cache[shippedHelper]).toBeDefined();
  });
});
