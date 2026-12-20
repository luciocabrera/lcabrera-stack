/*
 * What the suites that plant a reference in a copy of this package share: the
 * copies, a way to run the shipped closure over one, and a way to edit a file
 * in it.
 *
 * Kept free of the test runner, as `test-fixtures.mjs` is, so each suite keeps
 * its own `afterEach` and calls `drain` from it.
 */

import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { scratchDirectories } from './create-fixtures.mjs';

const PACKAGE_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

const PACKAGE_ENTRIES = ['assets', 'scripts', 'package.json'];

/** @param {string} prefix */
export const packageCopies = (prefix) => {
  const scratch = scratchDirectories(prefix);
  return {
    drain: scratch.drain,
    make: () => {
      const root = scratch.make();
      for (const entry of PACKAGE_ENTRIES) {
        cpSync(join(PACKAGE_ROOT, entry), join(root, entry), {
          recursive: true,
        });
      }
      symlinkSync(
        join(PACKAGE_ROOT, 'node_modules'),
        join(root, 'node_modules'),
      );
      return root;
    },
  };
};

/**
 * @param {string} root
 * @param {string} [profile]
 */
export const shippedClosure = (root, profile = 'monorepo') =>
  spawnSync(
    process.execPath,
    [
      join(root, 'scripts', 'devkit.mjs'),
      'closure',
      '--profile',
      profile,
      '--shipped',
    ],
    { cwd: root, encoding: 'utf8' },
  );

/**
 * @param {string} path
 * @param {string} text
 */
export const appendTo = (path, text) =>
  writeFileSync(path, `${readFileSync(path, 'utf8')}${text}`);
