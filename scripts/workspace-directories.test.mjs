/**
 * Pins the workspace globs the shipped install hook reads, so a consumer's own
 * packages under a nested glob keep their own TypeScript.
 *
 * Usage: vp test run scripts/workspace-directories.test.mjs
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

const require = createRequire(import.meta.url);
const {
  readPackageAt,
  workspaceDirectories,
} = require('../packages/devkit/assets/workspace/scripts/lib/eslint-typescript.cjs');

describe('workspaceDirectories', () => {
  const makeTree = (directories) => {
    const root = mkdtempSync(join(tmpdir(), 'workspace-globs-'));
    for (const directory of directories) {
      mkdirSync(join(root, directory), { recursive: true });
    }
    return root;
  };

  it('expands star, double-star and literal segments, and drops exclusions', () => {
    const root = makeTree([
      'apps/web',
      'libs/ui/button',
      'libs/ui/node_modules/dep',
      'packages/.git/hooks',
      'packages/a/b',
      'packages/skip/c',
      'tools',
    ]);
    try {
      const found = workspaceDirectories(root, [
        'apps/*',
        'libs/*/*',
        'packages/**',
        '!packages/skip/**',
        './tools',
      ]).map((directory) => directory.slice(root.length + 1));

      expect(found.toSorted()).toEqual([
        'apps/web',
        'libs/ui/button',
        'packages',
        'packages/a',
        'packages/a/b',
        'tools',
      ]);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it.each(['{apps,libs}/*', 'packages/?', 'packages/[ab]'])(
    'refuses %s, which it cannot expand, instead of matching nothing',
    (glob) => {
      expect(() => workspaceDirectories('/nowhere', [glob])).toThrow(
        new RegExp(
          `^\\.pnpmfile\\.cjs: unsupported workspace glob "${glob.replaceAll(/[?[\]{}*]/gu, String.raw`\$&`)}"\nThis hook reads`,
          'u',
        ),
      );
    },
  );

  it('matches a star inside a segment and treats regex characters literally', () => {
    const root = makeTree(['pkg-a', 'pkg.b', 'pkgxb', 'other']);
    try {
      const found = workspaceDirectories(root, ['pkg-*', 'pkg.b']).map(
        (directory) => directory.slice(root.length + 1),
      );

      expect(found.toSorted()).toEqual(['pkg-a', 'pkg.b']);
      expect(
        workspaceDirectories(root, ['pkg.*']).map((directory) =>
          directory.slice(root.length + 1),
        ),
      ).toEqual(['pkg.b']);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });
});

describe('readPackageAt', () => {
  it('reads no workspace glob while the catalog is below TypeScript 7', () => {
    const root = mkdtempSync(join(tmpdir(), 'workspace-hook-'));
    try {
      writeFileSync(
        join(root, 'pnpm-workspace.yaml'),
        "packages:\n  - '{apps,packages}/*'\ncatalogs:\n  build:\n    typescript: ^6.0.3\n",
      );
      const plugin = {
        name: 'their-plugin',
        peerDependencies: { eslint: '*' },
      };

      expect(readPackageAt(root)(plugin)).toBe(plugin);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it('leaves a workspace a nested glob names, and pins a package outside it', () => {
    const root = mkdtempSync(join(tmpdir(), 'workspace-hook-'));
    try {
      mkdirSync(join(root, 'packages/group/own'), { recursive: true });
      writeFileSync(
        join(root, 'pnpm-workspace.yaml'),
        "packages:\n  - 'packages/**'\ncatalogs:\n  build:\n    typescript: ^7.1.2\n",
      );
      writeFileSync(
        join(root, 'packages/group/own/package.json'),
        JSON.stringify({ name: 'own-plugin' }),
      );
      const readPackage = readPackageAt(root);
      const own = { name: 'own-plugin', peerDependencies: { eslint: '*' } };

      expect(readPackage(own)).toEqual(own);
      expect(
        readPackage({ ...own, name: 'their-plugin' }).dependencies,
      ).toEqual({ typescript: 'npm:typescript@6.0.3' });
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });
});
