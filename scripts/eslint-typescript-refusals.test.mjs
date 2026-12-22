/**
 * What the install hook says when it refuses a package: a short first line
 * naming the hook and the package, and the version it compared against on the
 * line after it. Kept beside `eslint-typescript.test.mjs`, which covers what
 * the hook decides.
 *
 * Usage: vp test run scripts/eslint-typescript-refusals.test.mjs
 */

import { createRequire } from 'node:module';

import { describe, expect, it } from 'vite-plus/test';

const require = createRequire(import.meta.url);
const {
  doesNeedTypeScript6,
  pinTypeScript6,
} = require('../packages/devkit/assets/workspace/scripts/lib/eslint-typescript.cjs');

const context = {
  catalogVersion: '7.0.2',
  workspaceNames: new Set(['@scope/workspace']),
};

describe('a refusal reached while deciding whether to pin', () => {
  it('refuses a typescript peer it cannot read, naming the package on the first line', () => {
    const refusal = () =>
      doesNeedTypeScript6(
        {
          name: 'odd-plugin',
          peerDependencies: { typescript: 'not a range' },
          version: '2.0.0',
        },
        context,
      );

    expect(refusal).toThrow(
      /^\.pnpmfile\.cjs: odd-plugin@2\.0\.0 has a typescript peer this hook cannot read\nIts range "not a range" could not be read: semver-range: cannot read/u,
    );
  });

  it('names the catalog version an unreadable peer was read against', () => {
    expect(() =>
      doesNeedTypeScript6(
        {
          name: 'odd-plugin',
          peerDependencies: { typescript: 'not a range' },
          version: '2.0.0',
        },
        { ...context, catalogVersion: '7.1.2' },
      ),
    ).toThrow(/whether that range admits TypeScript 7\.1\.2\.$/u);
  });
});

describe('a refusal reached while pinning', () => {
  it('refuses a package whose typescript peer excludes the TypeScript 6 it would install', () => {
    expect(() =>
      pinTypeScript6({
        name: 'old-plugin',
        peerDependencies: { eslint: '*', typescript: '>=3 <5' },
        version: '1.2.3',
      }),
    ).toThrow(
      /^\.pnpmfile\.cjs: old-plugin@1\.2\.3 has a typescript peer that excludes TypeScript 6\.0\.3\nIts range ">=3 <5"/u,
    );
  });

  it('names the TypeScript 6 it installs when the peer it would replace cannot be read', () => {
    expect(() =>
      pinTypeScript6({
        name: 'odd-plugin',
        peerDependencies: { eslint: '*', typescript: 'not a range' },
        version: '2.0.0',
      }),
    ).toThrow(
      /^\.pnpmfile\.cjs: odd-plugin@2\.0\.0 has a typescript peer this hook cannot read\n[^\n]*whether that range admits TypeScript 6\.0\.3\.$/u,
    );
  });
});
