/*
 * The install hook the monorepo rung ships, read from a tree `devkit create`
 * wrote: that it lands with the helpers it requires, that pnpm's `readPackage`
 * built from that tree gives an ESLint plugin TypeScript 6 once the catalog is
 * on TypeScript 7, and that a version which stops shipping it retires it.
 *
 * Usage: `vp run test` in this workspace; exits non-zero on a failing case.
 */

import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { resolveConfig } from './config.mjs';
import {
  createUnderWith,
  git,
  scratchDirectories,
} from './create-fixtures.mjs';
import { readFilesUnder } from './files.mjs';
import { MANIFEST_FILE, parseManifest } from './manifest.mjs';
import { destinationIn, nodeKindIn } from './retirement.mjs';
import { applySync, onDiskHasher, planSync } from './sync.mjs';

const HOOK_FILES = [
  '.pnpmfile.cjs',
  'scripts/lib/eslint-typescript.cjs',
  'scripts/lib/semver-range.cjs',
];

const ASSETS_ROOT = join(
  dirname(dirname(fileURLToPath(import.meta.url))),
  'assets',
);

const TYPESCRIPT_ESLINT = {
  name: 'typescript-eslint',
  peerDependencies: {
    eslint: '^8.57.0 || ^9.0.0 || ^10.0.0',
    typescript: '>=4.8.4 <6.1.0',
  },
  version: '8.99.0',
};

const scratches = scratchDirectories('devkit-pnpmfile-');

afterEach(scratches.drain);

const createdTree = (profile) => {
  const parent = scratches.make();
  const { code } = createUnderWith(vi, { parent, profile });
  expect(code).toBe(0);
  return join(parent, 'demo');
};

const moveCatalogToTypeScript7 = (tree) => {
  const file = join(tree, 'pnpm-workspace.yaml');
  const yaml = readFileSync(file, 'utf8');
  const moved = yaml.replace(/^ {4}typescript: .*$/m, '    typescript: ^7.1.2');
  expect(moved).not.toBe(yaml);
  writeFileSync(file, moved);
};

const readPackageIn = async (tree) => {
  const hook = await import(pathToFileURL(join(tree, '.pnpmfile.cjs')).href);
  return hook.default.hooks.readPackage;
};

const readPackageOnTypeScript7 = () => {
  const tree = createdTree('monorepo');
  moveCatalogToTypeScript7(tree);
  return readPackageIn(tree);
};

describe('the rungs that install the ESLint toolchain', () => {
  for (const profile of ['monorepo', 'full']) {
    test(`${profile} places the hook and the helpers it requires, recorded and committed`, () => {
      const tree = createdTree(profile);
      const recorded = Object.keys(
        JSON.parse(readFileSync(join(tree, MANIFEST_FILE), 'utf8')).files,
      );

      expect(
        HOOK_FILES.filter((path) => !existsSync(join(tree, path))),
      ).toEqual([]);
      expect(recorded).toEqual(expect.arrayContaining(HOOK_FILES));
      expect(git(['ls-files', ...HOOK_FILES], tree).split('\n')).toEqual(
        HOOK_FILES,
      );
    });
  }

  test('the repo rung, which installs no ESLint, places no hook', () => {
    const tree = createdTree('repo');

    expect(HOOK_FILES.filter((path) => existsSync(join(tree, path)))).toEqual(
      [],
    );
  });
});

describe('the emitted hook, on the catalog the tree is created with', () => {
  test('leaves every package as published, and fails no install', async () => {
    const readPackage = await readPackageIn(createdTree('monorepo'));
    const plugin = {
      name: 'some-eslint-plugin',
      peerDependencies: { eslint: '^9.0.0', typescript: '>=6.1.0' },
      version: '2.0.0',
    };

    expect(readPackage(TYPESCRIPT_ESLINT)).toEqual(TYPESCRIPT_ESLINT);
    expect(readPackage(plugin)).toEqual(plugin);
  });
});

describe('the emitted hook, with the catalog moved to TypeScript 7', () => {
  test('gives a package that runs inside ESLint TypeScript 6 in place of its peer', async () => {
    const readPackage = await readPackageOnTypeScript7();

    expect(readPackage(TYPESCRIPT_ESLINT)).toEqual({
      ...TYPESCRIPT_ESLINT,
      dependencies: { typescript: 'npm:typescript@6.0.3' },
      peerDependencies: { eslint: TYPESCRIPT_ESLINT.peerDependencies.eslint },
      peerDependenciesMeta: {},
    });
  });

  test('rewrites a parser whose typescript peer excludes 7, and leaves one that admits it', async () => {
    const readPackage = await readPackageOnTypeScript7();
    const parser = {
      name: '@typescript-eslint/typescript-estree',
      peerDependencies: { typescript: '>=4.8.4 <6.1.0' },
    };
    const bundler = {
      name: 'bundler',
      peerDependencies: { typescript: '^6.0.0 || ^7.0.0' },
    };

    expect(readPackage(parser).dependencies).toEqual({
      typescript: 'npm:typescript@6.0.3',
    });
    expect(readPackage(bundler)).toBe(bundler);
  });

  test('leaves the workspaces the tree declares, which bring their own typescript', async () => {
    const readPackage = await readPackageOnTypeScript7();
    const app = { name: 'web', peerDependencies: { eslint: '*' } };

    expect(readPackage(app)).toBe(app);
  });

  test('fails the install on a plugin whose typescript peer excludes TypeScript 6', async () => {
    const readPackage = await readPackageOnTypeScript7();

    expect(() =>
      readPackage({
        name: 'old-plugin',
        peerDependencies: { eslint: '*', typescript: '<5' },
        version: '1.0.0',
      }),
    ).toThrow(/old-plugin@1\.0\.0/);
  });

  test('still loads when a workspace glob names a directory the tree removed', async () => {
    const tree = createdTree('monorepo');
    moveCatalogToTypeScript7(tree);
    rmSync(join(tree, 'packages'), { force: true, recursive: true });
    const readPackage = await readPackageIn(tree);

    expect(readPackage(TYPESCRIPT_ESLINT).dependencies).toEqual({
      typescript: 'npm:typescript@6.0.3',
    });
  });
});

describe('a version that stops shipping the hook', () => {
  test('retires the three files from a tree that left them unedited', () => {
    const tree = createdTree('monorepo');
    const shipped = new Set(HOOK_FILES.map((path) => `workspace/${path}`));
    const assets = readFilesUnder({
      directory: ASSETS_ROOT,
      root: ASSETS_ROOT,
    }).filter((asset) => !shipped.has(asset.path));
    const entries = planSync({
      assets,
      config: resolveConfig(
        readFileSync(join(tree, 'devkit.config.json'), 'utf8'),
      ),
      destinationOf: destinationIn(tree),
      kindOf: nodeKindIn(tree),
      manifest: parseManifest(
        readFileSync(join(tree, MANIFEST_FILE), 'utf8'),
        '0.0.0',
      ),
      onDiskHash: onDiskHasher(tree),
    });
    applySync({ entries, root: tree });

    expect(
      entries
        .filter((entry) => HOOK_FILES.includes(entry.path))
        .map(({ path, state }) => [path, state]),
    ).toEqual(HOOK_FILES.map((path) => [path, 'retired']));
    expect(HOOK_FILES.filter((path) => existsSync(join(tree, path)))).toEqual(
      [],
    );
  });
});
